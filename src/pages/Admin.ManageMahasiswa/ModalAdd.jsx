import { Modal, Button, Spinner, Form } from "react-bootstrap";
import { useState, useEffect } from "react";
import axios from "axios";
import { urlApi } from "../../config";
import { Formik } from "formik";
import * as Yup from 'yup'
import ToastAlert from "../../components/ToastAlert";
import { getFormattedDateTime } from "../../utils/utilHook";

const validationSchema = Yup.object().shape({
    fullname: Yup.string().required("Tidak boleh kosong"),
    username: Yup.string().required("Tidak boleh kosong"),
    prodi: Yup.string().required("Tidak boleh kosong"),
    email: Yup.string().required("Tidak boleh kosong").email('Tidak valid'),
    password: Yup.string().required("Tidak boleh kosong").min(5, 'Terlalu pendek. Harus lebih dari 5 karakter'),
});

const ModalAdd = ({ show, handleClose = () => { }, onSuccess = () => { } }) => {
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [message, setMessage] = useState('')

    const [showToast, setShowToast] = useState(false);
    const [progress, setProgress] = useState(100);

    const _handleSubmit = async (values) => {
        setTimeout(async () => {
            try {
                const res = await axios.post(`${urlApi}/user/add-mahasiswa`, {
                    fullname: values.fullname,
                    username: values.username,
                    email: values.email,
                    password: values.password,
                    prodi: values.prodi,
                }, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                })

                if (res.data.success) { // jika berhasil
                    setShowToast(true)
                    setProgress(100);
                    setLoading(false)
                    setMessage(res.data.message)
                    setSuccess(res.data.success)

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

                    handleClose() // close modal
                    onSuccess();  // Beri tahu komponen induk bahwa data baru
                }
            } catch (err) { // jika gagal
                setShowToast(true)
                setProgress(100);
                setLoading(false)
                setMessage(err.response.data.message)
                setSuccess(false)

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

        setLoading(true)
    }

    return (
        <>
            <ToastAlert
                title={success ? 'Success!' : 'Oppss...'}
                message={message}
                onClose={() => setShowToast(false)}
                show={showToast}
                bg={success ? 'success' : 'danger'}
                progress={progress}
            />

            <Modal show={show} onHide={handleClose} backdrop="static">

                <Formik
                    initialValues={{
                        fullname: '',
                        username: '',
                        email: '',
                        password: '',
                        prodi: '',
                    }}
                    onSubmit={_handleSubmit}
                    validationSchema={validationSchema}
                    enableReinitialize={true}
                >

                    {({ errors, touched, handleSubmit, handleChange, handleBlur, setFieldValue, values }) => (
                        <form action="" onSubmit={handleSubmit}>
                            <Modal.Header closeButton>
                                <Modal.Title>Tambah Mahasiswa</Modal.Title>
                            </Modal.Header>
                            <Modal.Body>

                                <div className="row">
                                    <div className="col-md-6">
                                        <Form.Group className="mb-3">
                                            <Form.Label htmlFor="fullname">Nama Lengkap</Form.Label>
                                            <Form.Control
                                                type="text"
                                                placeholder="Nama Lengkap"
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                id="fullname"
                                                value={values.fullname}
                                                isInvalid={touched.fullname && errors.fullname ? true : false}
                                            />
                                            <Form.Control.Feedback type="invalid">
                                                {errors.fullname}
                                            </Form.Control.Feedback>
                                        </Form.Group>
                                    </div>
                                    <div className="col-md-6">
                                        <Form.Group className="mb-3">
                                            <Form.Label htmlFor="username">NIM</Form.Label>
                                            <Form.Control
                                                type="text"
                                                placeholder="Masukkan NIM"
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                id="username"
                                                value={values.username}
                                                isInvalid={touched.username && errors.username ? true : false}
                                            />
                                            <Form.Control.Feedback type="invalid">
                                                {errors.username}
                                            </Form.Control.Feedback>
                                        </Form.Group>
                                    </div>
                                </div>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="email">Email</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Masukkan Email"
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        id="email"
                                        value={values.email}
                                        isInvalid={touched.email && errors.email ? true : false}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.email}
                                    </Form.Control.Feedback>
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="prodi">Program Studi</Form.Label>
                                    <Form.Select
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        id="prodi"
                                        value={values.prodi}
                                        isInvalid={touched.prodi && errors.prodi ? true : false}
                                    >
                                        <option value="">...</option>
                                        <option value="D3 Teknik Listrik">D3 Teknik Listrik</option>
                                        <option value="D4 Teknik Listrik">D4 Teknik Listrik</option>
                                        <option value="D4 Teknik Informatika">D4 Teknik Informatika</option>
                                        <option value="D3 Teknik Komputer">D3 Teknik Komputer</option>
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">
                                        {errors.prodi}
                                    </Form.Control.Feedback>
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="password">Password</Form.Label>
                                    <Form.Control
                                        type="password"
                                        placeholder="Ex: 12345678"
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        id="password"
                                        value={values.password}
                                        isInvalid={touched.password && errors.password ? true : false}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.password}
                                    </Form.Control.Feedback>
                                </Form.Group>

                            </Modal.Body>

                            <Modal.Footer>
                                {loading ?
                                    <Button variant="primary" type="button" size="sm" disabled>
                                        <Spinner animation="border" size="sm" />
                                    </Button>
                                    : <Button variant="primary" type="submit" size="sm">Simpan</Button>}

                                <Button variant="secondary" size="sm" onClick={handleClose}>Batal</Button>
                            </Modal.Footer>
                        </form>
                    )}

                </Formik>
            </Modal>
        </>
    )
}

export default ModalAdd;