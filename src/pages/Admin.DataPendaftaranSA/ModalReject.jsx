import { Modal, Button, Spinner } from "react-bootstrap";
import { useState } from "react";
import ToastAlert from "../../components/ToastAlert";
import axios from "axios";
import { urlApi, urlStatic } from "../../config";
import { formatTanggal } from "../../utils/utilHook";

const ModalReject = ({ data, show, handleClose = () => { }, onSuccess = () => { } }) => {
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [message, setMessage] = useState('')

    const [showToast, setShowToast] = useState(false);
    const [progress, setProgress] = useState(100);

    const _handleSubmit = async () => {
        setTimeout(async () => {
            try {
                const res = await axios.put(`${urlApi}/semester-antara/update-status/${data.id}`, {
                    status: 'ditolak',
                    namaMahasiswa: data.namaMahasiswa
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

                <Modal.Header closeButton>
                    <Modal.Title>Tolak Untuk Pengajuan Mahasiswa</Modal.Title>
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
                                <td>{data.dariTanggal !== null && data.sampaiTanggal !== null ? `${formatTanggal(data.dariTanggal || '0000-00-00')} - ${formatTanggal(data.sampaiTanggal || '0000-00-00')}` : '-'}</td>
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

                    <div className="text-center mt-3"><b><i>Anda tidak setuju Mahasiswa tersebut untuk mengikuti SA pada Mata Kuliah Anda?</i></b></div>

                </Modal.Body>
                <Modal.Footer>
                    {loading ?
                        <Button variant="danger" type="button" size="sm" disabled>
                            <Spinner animation="border" size="sm" />
                        </Button>
                        : <Button variant="danger" type="submit" size="sm" onClick={_handleSubmit}>Ya, Tidak Setuju</Button>}

                    <Button variant="secondary" size="sm" onClick={handleClose}>Keluar</Button>
                </Modal.Footer>

            </Modal>
        </>
    )
}

export default ModalReject;