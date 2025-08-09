import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { getUserData } from "../../redux/slices/authSlice";
import { Formik } from "formik";
import * as Yup from 'yup'
import { Form, Spinner, Container, Row, Col } from "react-bootstrap";
import axios from "axios";
import { urlApi } from "../../config";
import ToastAlert from '../../components/ToastAlert'
import { Link } from "react-router-dom";
import SidebarAdmin from "../../templates/dashboard/SidebarAdmin";
import Header from "../../templates/dashboard/Header";
import SidebarMahasiswa from "../../templates/dashboard/SidebarMahasiswa";

const validationSchema = Yup.object().shape({
    oldPass: Yup.string().required("Required"),
    newPass: Yup.string().required("Required"),
    confirm_new_pass: Yup.string()
        .oneOf([Yup.ref('newPass'), null], "Password confirmation does not match")
        .required("Required"),
})

const Layout = () => {
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.auth);

    const [loadingCreate, setLoadingCreate] = useState(false)
    const [message, setMessage] = useState("")
    const [success, setSuccess] = useState(false)

    const [showAlert, setShowAlert] = useState(false);
    const [progress, setProgress] = useState(100);

    const [show, setShow] = useState(false);

    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const _handleSubmit = async (values) => {
        const oldPass = values.oldPass;
        const newPass = values.newPass;
        const confirm_new_pass = values.confirm_new_pass;

        setTimeout(async () => {
            try {
                const res = await axios.post(`${urlApi}/auth/change-pass`, {
                    oldPass: oldPass,
                    newPass: newPass,
                    confirm_new_pass: confirm_new_pass
                }, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                })

                // jika berhasil ubah password
                if (res.data.success) {
                    setShowAlert(true)
                    setProgress(100);
                    setMessage(res.data.message)
                    setSuccess(res.data.success)

                    values.oldPass = "";
                    values.newPass = "";
                    values.confirm_new_pass = "";

                    let interval = setInterval(() => {
                        setProgress((prev) => {
                            if (prev <= 0) {
                                clearInterval(interval);
                                setTimeout(() => {
                                    setShow(false);
                                }, 500);

                                return 0;
                            }

                            return prev - 2;
                        });
                    }, 100);
                }
            } catch (err) { // bila gagal ubah password
                setShowAlert(true)
                setProgress(100);
                setSuccess(false)
                setMessage(err.response.data.message)

                let interval = setInterval(() => {
                    setProgress((prev) => {
                        if (prev <= 0) {
                            clearInterval(interval);
                            setTimeout(() => {
                                setShowAlert(false);
                            }, 500);

                            return 0;
                        }

                        return prev - 2;
                    });
                }, 100);
            }

            setLoadingCreate(false)
        }, 1000)

        setLoadingCreate(true)
    }

    useEffect(() => {
        if (!user && !loading) {
            dispatch(getUserData())
        }
    }, [dispatch, user, loading])

    if (loading) {
        return <center><Spinner size="lg" className="mt-5" /></center>
    }

    // Pastikan user tidak null sebelum mengaksesnya
    if (!user) {
        return <p>No user data available.</p>; // jika user null, tampilkan pesan ini
    }

    return (
        <>
            <ToastAlert
                title={success ? 'Berhasil!' : 'Oppss...'}
                message={message}
                onClose={() => setShowAlert(false)}
                show={showAlert}
                bg={success ? 'success' : 'danger'}
                progress={progress}
            />

            <Header showSidebar={handleShow} namaUser={user.user.fullname} />

            <Container fluid>
                <Row>
                    {/* Sidebar (Desktop/Latop) */}
                    <Col md={3} lg={2} className="p-0 d-none d-lg-block">
                        <SidebarMahasiswa show={show} handleClose={handleClose} dataUser={user} mobile={false} />
                    </Col>

                    {/* Mobile (HP) */}
                    <SidebarMahasiswa show={show} handleClose={handleClose} dataUser={user} mobile />

                    {/* Konten Utama */}
                    <Col sm={12} md={9} lg={10}>
                        {/* Konten Utama */}
                        <div className="main-content">

                            <h3>Ganti Password</h3>
                            <div>Silahkan ganti password pada akun Anda sendiri</div><hr />

                            <div className="row justify-content-center">
                                <div className="col-md-7">
                                    <div className="card">
                                        <div className="card-body">
                                            <Formik
                                                initialValues={{
                                                    oldPass: '',
                                                    newPass: '',
                                                    confirm_new_pass: '',
                                                }}
                                                onSubmit={_handleSubmit}
                                                validationSchema={validationSchema}
                                                enableReinitialize={true}
                                            >
                                                {({ errors, touched, handleSubmit, handleChange, values }) => (

                                                    <form action="" onSubmit={handleSubmit}>
                                                        <Form.Group className="mb-3">
                                                            <Form.Label htmlFor="oldPass">Password Lama</Form.Label>
                                                            <Form.Control
                                                                type="password"
                                                                placeholder="Password Lama"
                                                                onChange={handleChange}
                                                                id="oldPass"
                                                                value={values.oldPass}
                                                                isInvalid={touched.oldPass && errors.oldPass ? true : false}
                                                            />
                                                            <Form.Control.Feedback type="invalid">
                                                                {errors.oldPass}
                                                            </Form.Control.Feedback>
                                                        </Form.Group>

                                                        <Form.Group className="mb-3">
                                                            <Form.Label htmlFor="newPass">Password Baru</Form.Label>
                                                            <Form.Control
                                                                type="password"
                                                                placeholder="Password Baru"
                                                                onChange={handleChange}
                                                                id="newPass"
                                                                value={values.newPass}
                                                                isInvalid={touched.newPass && errors.newPass ? true : false}
                                                            />
                                                            <Form.Control.Feedback type="invalid">
                                                                {errors.newPass}
                                                            </Form.Control.Feedback>
                                                        </Form.Group>

                                                        <Form.Group className="mb-3">
                                                            <Form.Label htmlFor="confirm_new_pass">Konfirmasi Password</Form.Label>
                                                            <Form.Control
                                                                type="password"
                                                                placeholder="Konfirmasi Password"
                                                                onChange={handleChange}
                                                                id="confirm_new_pass"
                                                                value={values.confirm_new_pass}
                                                                isInvalid={touched.confirm_new_pass && errors.confirm_new_pass ? true : false}
                                                            />
                                                            <Form.Control.Feedback type="invalid">
                                                                {errors.confirm_new_pass}
                                                            </Form.Control.Feedback>
                                                        </Form.Group>

                                                        <div className="row">
                                                            <div className="col-md-5 col-6">
                                                                {loadingCreate ?
                                                                    <button type="button" className="btn btn-primary w-100" disabled={true}>
                                                                        <Spinner animation="border" size="sm" />
                                                                    </button>
                                                                    : <button type="submit" className="btn btn-primary w-100">Simpan</button>}
                                                            </div>
                                                            <div className="col-md-4 col-6">
                                                                <Link to="/admin/dashboard" className="btn btn-danger w-100">Kembali</Link>
                                                            </div>
                                                        </div>
                                                    </form>

                                                )}
                                            </Formik>
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </Col>
                </Row>
            </Container>
        </>
    )
}

export default Layout;