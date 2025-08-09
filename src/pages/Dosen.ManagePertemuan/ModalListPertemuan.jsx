import { Modal, Button, Spinner, Table } from "react-bootstrap";
import { useEffect, useState } from "react";
import ToastAlert from "../../components/ToastAlert";
import axios from "axios";
import { urlApi } from "../../config";
import { formatTanggal } from "../../utils/utilHook";
import { Link } from "react-router-dom";

const ModalListPertemuan = ({ dataMatkul, show, handleClose = () => { }, onSuccess = () => { } }) => {
    const [success, setSuccess] = useState(false)
    const [message, setMessage] = useState('')

    const [showToast, setShowToast] = useState(false);
    const [progress, setProgress] = useState(100);

    const [listPertemuan, setListPertemuan] = useState([])

    const _listPertemuan = async () => {
        const res = await axios.get(`${urlApi}/pertemuan/${dataMatkul.id}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListPertemuan(res.data.result)
    }

    useEffect(() => {
        if(show){
            _listPertemuan()
        }
    }, [show])

    const _handleDelete = async () => {
        setTimeout(async () => {
            try {
                const res = await axios.delete(`${urlApi}/semester-antara/${data.id}`, {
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

            <Modal show={show} onHide={handleClose} backdrop="static" size="lg">

                <Modal.Header closeButton>
                    <Modal.Title>List Pertemuan</Modal.Title>
                </Modal.Header>
                <Modal.Body>

                    <h5>List Pertemuan</h5>
                    <div>Pertemuan yang sudah Anda buat untuk Matkul <b>{dataMatkul.namaMatkul}</b></div>

                    <Table striped bordered hover responsive size="sm" className="mt-4">
                        <thead>
                            <tr align="center">
                                <th>Pertemuan Ke</th>
                                <th>Tanggal Pertemuan</th>
                                <th>Opsi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {listPertemuan.length > 0 ? (
                                listPertemuan.map((data, index) => (
                                    <tr key={index} align="center">
                                        <td>{data.pertemuan_ke}</td>
                                        <td>{formatTanggal(data.tanggal_pertemuan || '0000-00-00')}</td>
                                        <td>
                                            <Link to={`/dosen/kehadiran/${data.id}`} style={{textDecoration: 'none'}}>Cek Kehadiran</Link>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="10" align="center">
                                        Tidak ada data
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </Table>

                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" size="sm" onClick={handleClose}>Keluar</Button>
                </Modal.Footer>

            </Modal>
        </>
    )
}

export default ModalListPertemuan;