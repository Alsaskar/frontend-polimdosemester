import { Modal, Button, Spinner, Form } from "react-bootstrap";
import { useState, useEffect } from "react";
import axios from "axios";
import { urlApi } from "../../config";
import { Formik } from "formik";
import * as Yup from 'yup'
import ToastAlert from "../../components/ToastAlert";

const validationSchema = Yup.object().shape({
    fileTugas: Yup.mixed().required("File harus diunggah").test("fileFormat", "Format file tidak valid", value => {
        return value && value.type === "application/pdf";
    }),
});

const ModalUpload = ({ show, data, jadwalId, handleClose = () => { }, onSuccess = () => { } }) => {
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [message, setMessage] = useState('')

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

                formData.append('mahasiswaId', data?.mahasiswaId)
                formData.append('pertemuanMahasiswaId', data?.id)
                formData.append('jadwalId', jadwalId)
                formData.append('fileTugas', values.fileTugas)

                const res = await axios.post(`${urlApi}/pertemuan/upload-tugas`, formData, {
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

                                {data?.statusUpload === 'sudah' && (
                                    <div className="alert alert-success">
                                        Anda sudah mengupload tugas sebelumnya, tapi jika tugasnya salah, silahkan upload lagi
                                    </div>
                                )}

                                <h5 className="text-center mb-3">Silahkan upload tugas Anda pada pertemuan ke {data?.pertemuan.pertemuan_ke}</h5>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="fileTugas">File <font color="red">*</font></Form.Label>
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

export default ModalUpload;