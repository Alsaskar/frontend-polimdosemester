import { Modal, Button, Spinner, Form } from "react-bootstrap";
import { useState, useEffect } from "react";
import axios from "axios";
import { urlApi } from "../../config";
import { Formik } from "formik";
import * as Yup from 'yup'
import ToastAlert from "../../components/ToastAlert";
import { getTodayDate } from "../../utils/utilHook";

const validationSchema = Yup.object().shape({
    pertemuan_ke: Yup.string().required("Tidak boleh kosong"),
});

const ModalBuatPertemuan = ({ show, dataMatkul, handleClose = () => { }, onSuccess = () => { } }) => {
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [message, setMessage] = useState('')

    const [showToast, setShowToast] = useState(false);
    const [progress, setProgress] = useState(100);

    const _handleSubmit = async (values, { resetForm }) => {
        setTimeout(async () => {
            try {
                const res = await axios.post(`${urlApi}/pertemuan`, {
                    matkulId: dataMatkul.id,
                    pertemuan_ke: values.pertemuan_ke,
                    tanggal_pertemuan: getTodayDate(),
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

                resetForm()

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
                        pertemuan_ke: '',
                    }}
                    onSubmit={_handleSubmit}
                    validationSchema={validationSchema}
                    enableReinitialize={true}
                >

                    {({ errors, touched, handleSubmit, handleChange, handleBlur, setFieldValue, values }) => (
                        <form action="" onSubmit={handleSubmit} encType="multipart/form-data">
                            <Modal.Header closeButton>
                                <Modal.Title>Buat Pertemuan</Modal.Title>
                            </Modal.Header>
                            <Modal.Body>

                                <div className="text-center">Buat Pertemuan untuk Mata Kuliah <b><i>{dataMatkul.namaMatkul}</i></b></div>

                                <Form.Group className="mb-3 mt-3">
                                    <Form.Label htmlFor="pertemuan_ke">Pertemuan Ke</Form.Label>
                                    <Form.Select
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        id="pertemuan_ke"
                                        value={values.pertemuan_ke}
                                        isInvalid={touched.pertemuan_ke && errors.pertemuan_ke ? true : false}
                                    >
                                        <option value="">...</option>
                                        <option value="1">1</option>
                                        <option value="2">2</option>
                                        <option value="3">3</option>
                                        <option value="4">4</option>
                                        <option value="5">5</option>
                                        <option value="6">6</option>
                                        <option value="7">7</option>
                                        <option value="8">8</option>
                                        <option value="9">9</option>
                                        <option value="10">10</option>
                                        <option value="11">11</option>
                                        <option value="12">12</option>
                                        <option value="13">13</option>
                                        <option value="14">14</option>
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">
                                        {errors.pertemuan_ke}
                                    </Form.Control.Feedback>
                                </Form.Group>

                            </Modal.Body>

                            <Modal.Footer>
                                {loading ?
                                    <Button variant="primary" type="button" size="sm" disabled>
                                        <Spinner animation="border" size="sm" />
                                    </Button>
                                    : <Button variant="primary" type="submit" size="sm">Buat</Button>}

                                <Button variant="secondary" size="sm" onClick={handleClose}>Batal</Button>
                            </Modal.Footer>
                        </form>
                    )}

                </Formik>

            </Modal>
        </>
    )
}

export default ModalBuatPertemuan;