import { Modal, Button, Table } from "react-bootstrap";
import { useEffect, useState } from "react";
import axios from "axios";
import { urlApi, urlStatic } from "../../config";
import { showTanggal } from "../../utils/utilHook";
import { Link } from "react-router-dom";

const ModalLihatTugas = ({ pertemuanMahasiswaId, mahasiswaId, jadwalId, show, handleClose = () => { }, onSuccess = () => { } }) => {
    const [dataTugas, setDataTugas] = useState([])
    const [totalData, setTotalData] = useState(0)

    const _fetchDataTugas = async () => {
        const res = await axios.get(`${urlApi}/nilai-mahasiswa/get-tugas/${pertemuanMahasiswaId}?mahasiswaId=${mahasiswaId}&jadwalId=${jadwalId}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setDataTugas(res.data.result)
        setTotalData(res.data.totalData)
    }

    useEffect(() => {
        if (show) {
            _fetchDataTugas()
        }
    }, [show])

    return (
        <>
            <Modal show={show} onHide={handleClose} backdrop="static">
                <Modal.Header closeButton>
                    <Modal.Title>Tugas Mahasiswa</Modal.Title>
                </Modal.Header>
                <Modal.Body>

                    {totalData > 0 ?
                    
                    <div className="alert alert-primary">
                        <h5>Data Tugas</h5><hr />

                        <div>Tanggal Upload : <b><i>{showTanggal(dataTugas.tanggalUpload)}</i></b></div>
                        <div>File Tugas : <b><i><Link to={`${urlStatic}/file-tugas/${dataTugas.fileTugas}`} target="_blank" style={{textDecoration: 'none'}}>Lihat Disini</Link></i></b></div>
                    </div>

                    :

                    <div className="alert alert-danger">
                        Tugas belum di upload
                    </div>

                    }

                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" size="sm" onClick={handleClose}>
                        Keluar
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default ModalLihatTugas;