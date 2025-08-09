import { Modal, Button, Spinner, Form } from "react-bootstrap";
import { useState, useEffect } from "react";
import axios from "axios";
import { urlApi } from "../../config";
import { Formik } from "formik";
import * as Yup from 'yup'
import ToastAlert from "../../components/ToastAlert";
import { getFormattedDateTime } from "../../utils/utilHook";

const validationSchema = Yup.object().shape({
    judul: Yup.string().required("Tidak boleh kosong"),
    isi: Yup.string().required("Tidak boleh kosong"),
    kategori: Yup.string().required("Tidak boleh kosong"),
});

const ModalAdd = ({ show, userId, handleClose = () => { }, onSuccess = () => { } }) => {
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [message, setMessage] = useState('')

    const [showToast, setShowToast] = useState(false);
    const [progress, setProgress] = useState(100);

    const [listKategori, setListKategori] = useState([])

    const _dataKategori = async () => {
        const res = await axios.get(`${urlApi}/pengumuman/list-kategori`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListKategori(res.data.result)
    }

    useEffect(() => {
        _dataKategori()
    }, [])

    const _handleSubmit = async (values) => {
        setTimeout(async () => {
            try {
                const res = await axios.post(`${urlApi}/pengumuman`, {
                    userId: userId,
                    judul: values.judul,
                    kategori: values.kategori,
                    isi: values.isi,
                    tglCreate: getFormattedDateTime()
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

            <Modal show={show} onHide={handleClose} backdrop="static" size="lg">

                <Formik
                    initialValues={{
                        judul: '',
                        kategori: '',
                        isi: '',
                    }}
                    onSubmit={_handleSubmit}
                    validationSchema={validationSchema}
                    enableReinitialize={true}
                >

                    {({ errors, touched, handleSubmit, handleChange, handleBlur, setFieldValue, values }) => (
                        <form action="" onSubmit={handleSubmit}>
                            <Modal.Header closeButton>
                                <Modal.Title>Buat Pengumuman</Modal.Title>
                            </Modal.Header>
                            <Modal.Body>

                                <div className="row">
                                    <div className="col-md-6">
                                        <Form.Group className="mb-3">
                                            <Form.Label htmlFor="judul">Judul</Form.Label>
                                            <Form.Control
                                                type="text"
                                                placeholder="Masukkan Judul"
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                id="judul"
                                                value={values.judul}
                                                isInvalid={touched.judul && errors.judul ? true : false}
                                            />
                                            <Form.Control.Feedback type="invalid">
                                                {errors.judul}
                                            </Form.Control.Feedback>
                                        </Form.Group>
                                    </div>
                                    <div className="col-md-6">
                                        <Form.Group className="mb-3">
                                            <Form.Label htmlFor="kategori">Kategori</Form.Label>
                                            <Form.Select
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                id="kategori"
                                                value={values.kategori}
                                                isInvalid={touched.kategori && errors.kategori ? true : false}
                                            >
                                                <option value="">...</option>

                                                {listKategori.map((data, index) => {
                                                    return <option key={index} value={`${data.namaKategori}`}>{`${data.namaKategori}`}</option>
                                                })}

                                            </Form.Select>
                                            <Form.Control.Feedback type="invalid">
                                                {errors.kategori}
                                            </Form.Control.Feedback>
                                        </Form.Group>
                                    </div>
                                </div>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="isi">Isi</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Isi Pengumuman"
                                        as="textarea"
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        rows={8}
                                        id="isi"
                                        value={values.isi}
                                        isInvalid={touched.isi && errors.isi ? true : false}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.isi}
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