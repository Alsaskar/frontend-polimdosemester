import { Col, Container, Row, Spinner, Card, Form, Button, Table } from "react-bootstrap"
import Header from "../../templates/dashboard/Header"
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { getUserData } from "../../redux/slices/authSlice";
import axios from "axios";
import { urlApi } from "../../config";
import SidebarAdmin from "../../templates/dashboard/SidebarAdmin";
import { Formik } from "formik";
import * as Yup from 'yup'
import ToastAlert from "../../components/ToastAlert";
import { FaBan, FaLock } from "react-icons/fa";
import ModalNonaktif from "./ModalNonaktif";
import { formatTanggal } from '../../utils/utilHook'

const validationSchema = Yup.object().shape({
    tahun_ajaran: Yup.string()
        .required("Tidak boleh kosong")
        .matches(/^\d{4}\/\d{4}$/, "Format harus seperti 2024/2025"),
    tgl_mulai_kuliah: Yup.string().required("Tidak boleh kosong"),
    tgl_mulai_pendaftaran: Yup.string().required("Tidak boleh kosong"),
    tgl_selesai_pendaftaran: Yup.string().required("Tidak boleh kosong")
});

const Layout = () => {
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.auth);

    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const [loadingAdd, setLoadingAdd] = useState(false)
    const [message, setMessage] = useState("")
    const [success, setSuccess] = useState(false)

    const [showToast, setShowToast] = useState(false);
    const [progress, setProgress] = useState(100);

    const [selectedData, setSelectedData] = useState([])
    const [jadwal, setJadwal] = useState([])

    const [showModalNonaktif, setShowModalNonaktif] = useState(false)
    const _handleShowModalNonaktif = () => setShowModalNonaktif(true)
    const _handleCloseModalNonaktif = () => setShowModalNonaktif(false)

    const _jadwal = async () => {
        const res = await axios.get(`${urlApi}/jadwal`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setJadwal(res.data.result)
    }

    useEffect(() => {
        _jadwal()
    }, [])

    const _handleSubmit = async (values, { resetForm }) => {
        setTimeout(async () => {
            try {
                const res = await axios.post(`${urlApi}/jadwal`, {
                    tahun_ajaran: values.tahun_ajaran,
                    tgl_mulai_kuliah: values.tgl_mulai_kuliah,
                    tgl_mulai_pendaftaran: values.tgl_mulai_pendaftaran,
                    tgl_selesai_pendaftaran: values.tgl_selesai_pendaftaran
                }, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                })

                if (res.data.success) { // jika berhasil
                    setShowToast(true)
                    setProgress(100);
                    setLoadingAdd(false)
                    setMessage(res.data.message)
                    setSuccess(res.data.success)

                    resetForm();
                    _jadwal();

                    let interval = setInterval(() => {
                        setProgress((prev) => {
                            if (prev <= 0) {
                                clearInterval(interval);
                                setTimeout(() => setShowToast(false), 500);

                                return 0;
                            }

                            return prev - 2;
                        });
                    }, 100);
                }
            } catch (err) { // jika gagal
                setShowToast(true)
                setProgress(100);
                setLoadingAdd(false)
                setMessage(err.response.data.message)
                setSuccess(false)

                resetForm();

                let interval = setInterval(() => {
                    setProgress((prev) => {
                        if (prev <= 0) {
                            clearInterval(interval);
                            setTimeout(() => setShowToast(false), 500);

                            return 0;
                        }

                        return prev - 2;
                    });
                }, 100);
            }
        }, 1000)

        setLoadingAdd(true)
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
            <Header showSidebar={handleShow} namaUser={user.user.fullname} />

            <ModalNonaktif 
                show={showModalNonaktif}
                data={selectedData}
                handleClose={_handleCloseModalNonaktif}
                onSuccess={_jadwal}
            />

            <ToastAlert
                title={success ? 'Success!' : 'Oppss...'}
                message={message}
                onClose={() => setShowToast(false)}
                show={showToast}
                bg={success ? 'success' : 'danger'}
                progress={progress}
            />

            <Container fluid>
                <Row>
                    {/* Sidebar (Desktop/Latop) */}
                    <Col md={3} lg={2} className="p-0 d-none d-lg-block">
                        <SidebarAdmin show={show} handleClose={handleClose} dataUser={user} mobile={false} />
                    </Col>

                    {/* Mobile (HP) */}
                    <SidebarAdmin show={show} handleClose={handleClose} dataUser={user} mobile />

                    {/* Konten Utama */}
                    <Col sm={12} md={9} lg={10}>
                        {/* Konten Utama */}
                        <div className="main-content">

                            <div className="card">
                                <div className="card-body">
                                    <h4>Buat Jadwal SA</h4>
                                    <div>Silahkan untuk membuat atau membuka jadwal Pendaftaran Semester Antara</div><hr />

                                    <Formik
                                        initialValues={{
                                            tahun_ajaran: '',
                                            tgl_mulai_kuliah: '',
                                            tgl_mulai_pendaftaran: '',
                                            tgl_selesai_pendaftaran: ''
                                        }}
                                        onSubmit={_handleSubmit}
                                        validationSchema={validationSchema}
                                        enableReinitialize={true}
                                    >

                                        {({ errors, touched, handleSubmit, handleChange, handleBlur, setFieldValue, values }) => (
                                            <form action="" onSubmit={handleSubmit}>

                                                <div className="row">
                                                    <div className="col-md-6">
                                                        <Form.Group className="mb-3">
                                                            <Form.Label htmlFor="tahun_ajaran">Tahun Ajaran</Form.Label>
                                                            <Form.Control
                                                                type="text"
                                                                placeholder="Contoh: 2024/2025"
                                                                onChange={handleChange}
                                                                onBlur={handleBlur}
                                                                id="tahun_ajaran"
                                                                value={values.tahun_ajaran}
                                                                isInvalid={touched.tahun_ajaran && errors.tahun_ajaran ? true : false}
                                                            />
                                                            <Form.Control.Feedback type="invalid">
                                                                {errors.tahun_ajaran}
                                                            </Form.Control.Feedback>
                                                        </Form.Group>
                                                    </div>
                                                    <div className="col-md-6">
                                                        <Form.Group className="mb-3">
                                                            <Form.Label htmlFor="tgl_mulai_kuliah">Tanggal Mulai Kuliah</Form.Label>
                                                            <Form.Control
                                                                type="date"
                                                                placeholder="Masukkan Tanggal Mulai Kuliah"
                                                                onChange={handleChange}
                                                                onBlur={handleBlur}
                                                                id="tgl_mulai_kuliah"
                                                                value={values.tgl_mulai_kuliah}
                                                                isInvalid={touched.tgl_mulai_kuliah && errors.tgl_mulai_kuliah ? true : false}
                                                            />
                                                            <Form.Control.Feedback type="invalid">
                                                                {errors.tgl_mulai_kuliah}
                                                            </Form.Control.Feedback>
                                                        </Form.Group>
                                                    </div>
                                                </div>

                                                <div className="row">
                                                    <div className="col-md-6">
                                                        <Form.Group className="mb-3">
                                                            <Form.Label htmlFor="tgl_mulai_pendaftaran">Tanggal Mulai Pendaftaran</Form.Label>
                                                            <Form.Control
                                                                type="date"
                                                                placeholder="Masukkan Tanggal Mulai Pendaftaran"
                                                                onChange={handleChange}
                                                                onBlur={handleBlur}
                                                                id="tgl_mulai_pendaftaran"
                                                                value={values.tgl_mulai_pendaftaran}
                                                                isInvalid={touched.tgl_mulai_pendaftaran && errors.tgl_mulai_pendaftaran ? true : false}
                                                            />
                                                            <Form.Control.Feedback type="invalid">
                                                                {errors.tgl_mulai_pendaftaran}
                                                            </Form.Control.Feedback>
                                                        </Form.Group>
                                                    </div>
                                                    <div className="col-md-6">
                                                        <Form.Group className="mb-3">
                                                            <Form.Label htmlFor="tgl_selesai_pendaftaran">Tanggal Selesai Pendaftaran</Form.Label>
                                                            <Form.Control
                                                                type="date"
                                                                placeholder="Masukkan Tanggal Selesai Pendaftaran"
                                                                onChange={handleChange}
                                                                onBlur={handleBlur}
                                                                id="tgl_selesai_pendaftaran"
                                                                value={values.tgl_selesai_pendaftaran}
                                                                isInvalid={touched.tgl_selesai_pendaftaran && errors.tgl_selesai_pendaftaran ? true : false}
                                                            />
                                                            <Form.Control.Feedback type="invalid">
                                                                {errors.tgl_selesai_pendaftaran}
                                                            </Form.Control.Feedback>
                                                        </Form.Group>
                                                    </div>
                                                </div>

                                                <div className="row">
                                                    <div className="col-md-2">
                                                        {loadingAdd ?
                                                            <Button variant="primary" type="button" size="sm" className="w-100" disabled>
                                                                <Spinner animation="border" size="sm" />
                                                            </Button>
                                                            : <Button variant="primary" type="submit" size="sm" className="w-100">Simpan</Button>}
                                                    </div>
                                                </div>

                                            </form>

                                        )}

                                    </Formik>

                                </div>
                            </div>

                            <div className="card mt-3">
                                <div className="card-body">
                                    <h4>Jadwal Semester Antara</h4><hr />

                                    <Table striped bordered hover responsive size="sm">
                                        <thead>
                                            <tr align="center">
                                                <th>#</th>
                                                <th>Tahun Ajaran</th>
                                                <th>Mulai Kuliah</th>
                                                <th>Mulai Pendaftaran</th>
                                                <th>Selesai Pendaftaran</th>
                                                <th>Status</th>
                                                <th>Opsi</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {jadwal.length > 0 ? (
                                                jadwal.map((data, index) => (
                                                    <tr key={index} align="center">
                                                        <td>{index + 1}</td>
                                                        <td>{data.tahun_ajaran}</td>
                                                        <td>{formatTanggal(data.tgl_mulai_kuliah)}</td>
                                                        <td>{formatTanggal(data.tgl_mulai_pendaftaran)}</td>
                                                        <td>{formatTanggal(data.tgl_selesai_pendaftaran)}</td>
                                                        <td>{data.status === 'aktif' ? <font color="green">Aktif</font> : <font color="red">Tidak</font>}</td>
                                                        <td>
                                                            {data.status === 'aktif' && (
                                                                <Button
                                                                    variant="danger"
                                                                    size="sm"
                                                                    onClick={() => {
                                                                        setSelectedData(data)
                                                                        _handleShowModalNonaktif()
                                                                    }}
                                                                    title="Nonaktifkan/Kunci"
                                                                >
                                                                    <FaLock />
                                                                </Button>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="9" align="center">
                                                        Belum ada Jadwal
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </Table>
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