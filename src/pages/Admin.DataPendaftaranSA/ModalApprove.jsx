import { Modal, Button, Spinner, Form } from "react-bootstrap";
import { useState } from "react";
import ToastAlert from "../../components/ToastAlert";
import axios from "axios";
import { urlApi, urlStatic } from "../../config";
import { formatTanggal, getTodayDate } from "../../utils/utilHook";
import { Formik } from "formik";
import * as Yup from 'yup'

const validationSchema = Yup.object().shape({
    dariTanggal: Yup.string().required("Tidak boleh kosong"),
    sampaiTanggal: Yup.string().required("Tidak boleh kosong"),
});

const ModalAprrove = ({ data, show, handleClose = () => { }, onSuccess = () => { } }) => {
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [message, setMessage] = useState('')

    const [showToast, setShowToast] = useState(false);
    const [progress, setProgress] = useState(100);

    const _handleSubmit = async (values) => {
        setTimeout(async () => {
            try {
                const res = await axios.put(`${urlApi}/semester-antara/update-status/${data.id}`, {
                    status: 'diterima',
                    namaMahasiswa: data.namaMahasiswa,
                    dariTanggal: values.dariTanggal,
                    sampaiTanggal: values.sampaiTanggal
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
                setMessage(err.data.response.message)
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
                        dariTanggal: getTodayDate(),
                        sampaiTanggal: '',
                    }}
                    onSubmit={_handleSubmit}
                    validationSchema={validationSchema}
                    enableReinitialize={true}
                >
                    {({ errors, touched, handleSubmit, handleChange, handleBlur, setFieldValue, values }) => (
                        <form action="" onSubmit={handleSubmit} encType="multipart/form-data">
                            <Modal.Header closeButton>
                                <Modal.Title>Terima Untuk Pengajuan Mahasiswa</Modal.Title>
                            </Modal.Header>
                            <Modal.Body>

                                <h5>Berikut Data Pengajuan Mahasiswa</h5>

                                <table width="100%">
                                    <tbody>
                                        <tr>
                                            <td>Mahasiswa</td>
                                            <td>:</td>
                                            <td>{data.namaMahasiswa}</td>
                                        </tr>
                                        <tr>
                                            <td>NIM</td>
                                            <td>:</td>
                                            <td>{data.nim}</td>
                                        </tr>
                                        <tr>
                                            <td>Matkul (Mata Kuliah)</td>
                                            <td>:</td>
                                            <td>{data.matkul}</td>
                                        </tr>
                                        <tr>
                                            <td>Semester</td>
                                            <td>:</td>
                                            <td>{data.semester}</td>
                                        </tr>
                                        <tr>
                                            <td>Prodi</td>
                                            <td>:</td>
                                            <td>{data.prodi}</td>
                                        </tr>
                                        <tr>
                                            <td>Nilai Lama</td>
                                            <td>:</td>
                                            <td>{data.nilaiLama}</td>
                                        </tr>
                                        <tr>
                                            <td>Waktu Perbaikan</td>
                                            <td>:</td>
                                            <td>{data.dariTanggal !== null && data.sampaiTanggal !== null ? `${formatTanggal(data.dariTanggal)} - ${formatTanggal(data.sampaiTanggal)}` : '-' }</td>
                                        </tr>
                                    </tbody>
                                </table>

                                <div id="preview-bukti" className="mt-3">
                                    <h6>Bukti Pembayaran UKT</h6>
                                    <a href={`${urlStatic}/img-bukti-pembayaran/${data.buktiPembayaran}`} target="_blank">
                                        <img
                                            src={`${urlStatic}/img-bukti-pembayaran/${data.buktiPembayaran}`}
                                            alt="Bukti Pembayaran UKT"
                                            style={{ height: '300px' }}
                                        />
                                    </a>
                                </div>

                                <div className="text-center mt-3"><b><i>Yakin ingin menyetujui {data.namaMahasiswa} untuk mengikuti Semester Antara ?</i></b></div>

                                <div className="row mt-3">
                                    <div className="col-md-12 col-12">
                                        <Form.Group className="mb-3">
                                            <Form.Label>Waktu Perbaikan</Form.Label>
                                            <div className="d-flex align-items-center gap-2">
                                                <Form.Control
                                                    type="date"
                                                    name="dariTanggal"
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    value={values.dariTanggal}
                                                    isInvalid={touched.dariTanggal && errors.dariTanggal}
                                                />
                                                <span className="mx-2">sampai</span>
                                                <Form.Control
                                                    type="date"
                                                    name="sampaiTanggal"
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    value={values.sampaiTanggal}
                                                    isInvalid={touched.sampaiTanggal && errors.sampaiTanggal}
                                                />
                                            </div>
                                        </Form.Group>

                                    </div>
                                </div>

                            </Modal.Body>
                            <Modal.Footer>
                                {loading ?
                                    <Button variant="success" type="button" size="sm" disabled>
                                        <Spinner animation="border" size="sm" />
                                    </Button>
                                    : <Button variant="success" type="submit" size="sm">Yakin</Button>}

                                <Button variant="secondary" size="sm" onClick={handleClose}>Belum</Button>
                            </Modal.Footer>
                        </form>

                    )}

                </Formik>

            </Modal>
        </>
    )
}

export default ModalAprrove;