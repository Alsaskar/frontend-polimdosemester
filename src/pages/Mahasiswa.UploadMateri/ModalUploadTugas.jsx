import { Modal, Button, Spinner, Form } from "react-bootstrap";
import { useState, useEffect } from "react";
import axios from "axios";
import { urlApi } from "../../config";
import { Formik } from "formik";
import * as Yup from 'yup'
import ToastAlert from "../../components/ToastAlert";
import { getTodayDate } from "../../utils/utilHook";

const validationSchema = Yup.object().shape({
    judulMateri: Yup.string().required("Tidak boleh kosong"),
    fileTugas: Yup.mixed().required("Tugas harus diunggah").test("fileFormat", "Format file tidak valid", value => {
        return value && value.type === "application/pdf";
    }),
});

const ModalUploadTugas = ({ show, idSA, handleClose = () => { }, onSuccess = () => { } }) => {
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [message, setMessage] = useState('')

    const [listMateri, setListMateri] = useState([])

    const [showToast, setShowToast] = useState(false);
    const [progress, setProgress] = useState(100);

    const handleFileChange = (e, setFieldValue) => {
        const file = e.target.files[0];

        if (file) {
            setFieldValue('fileTugas', file); // Set value Formik dengan file yang dipilih
        }
    };

    const _handleSubmit = async (values) => {
        setTimeout(async () => {
            try {

                const formData = new FormData();

                formData.append('tglUploadTugas', getTodayDate())
                formData.append('fileTugas', values.fileTugas)

                const res = await axios.put(`${urlApi}/materi/upload-tugas/${values.judulMateri}`, formData, {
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

    const _listMateri = async () => {
        const res = await axios.get(`${urlApi}/materi/${idSA}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListMateri(res.data.result)
    }

    useEffect(() => {
        if (show && idSA) {
            _listMateri()
        }
    }, [show, idSA])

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
                        judulMateri: '',
                        fileTugas: null
                    }}
                    onSubmit={_handleSubmit}
                    validationSchema={validationSchema}
                    enableReinitialize={true}
                >

                    {({ errors, touched, handleSubmit, handleChange, handleBlur, setFieldValue, values }) => (
                        <form action="" onSubmit={handleSubmit} encType="multipart/form-data">
                            <Modal.Header closeButton>
                                <Modal.Title>Upload Tugas</Modal.Title>
                            </Modal.Header>
                            <Modal.Body>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="judulMateri">Pilih Materi</Form.Label>
                                    <Form.Select
                                        onChange={(e) => {
                                            setFieldValue('judulMateri', e.target.value);
                                        }}
                                        onBlur={handleBlur}
                                        id="judulMateri"
                                        value={values.judulMateri}
                                        isInvalid={touched.judulMateri && errors.judulMateri ? true : false}
                                    >
                                        <option value="">...</option>

                                        {listMateri.map((data, index) => {
                                            return <option key={index} value={`${data.id}`}>{data.materi}</option>
                                        })}
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">
                                        {errors.judulMateri}
                                    </Form.Control.Feedback>
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="fileTugas">File Tugas <font color="red">*</font></Form.Label>
                                    <Form.Control
                                        type="file"
                                        id="fileTugas"
                                        onChange={(e) => handleFileChange(e, setFieldValue)}
                                        isInvalid={touched.fileTugas && errors.fileTugas ? true : false}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.fileTugas}
                                    </Form.Control.Feedback>
                                </Form.Group>

                            </Modal.Body>

                            <Modal.Footer>
                                {loading ?
                                    <Button variant="primary" type="button" size="sm" disabled>
                                        <Spinner animation="border" size="sm" />
                                    </Button>
                                    : <Button variant="primary" type="submit" size="sm">Upload</Button>}

                                <Button variant="secondary" size="sm" onClick={handleClose}>Batal</Button>
                            </Modal.Footer>
                        </form>
                    )}

                </Formik>
            </Modal>
        </>
    )
}

export default ModalUploadTugas;