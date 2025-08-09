import { Modal, Button, Table } from "react-bootstrap";
import { useEffect, useState } from "react";
import axios from "axios";
import { urlApi } from "../../config";

const ModalListTopik = ({ dataUser, show, handleClose = () => { }, onSuccess = () => { } }) => {
    const [listTopik, setListTopik] = useState([])

    const _fetchDataTopik = async () => {
        const res = await axios.get(`${urlApi}/absen/topik/${dataUser.id}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListTopik(res.data.result)
    }

    useEffect(() => {
        if (show) {
            _fetchDataTopik()
        }
    }, [show])

    return (
        <>
            <Modal show={show} onHide={handleClose} backdrop="static" size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Semua Topik pada setiap pertemuan</Modal.Title>
                </Modal.Header>
                <Modal.Body>

                    <h4>Topik</h4>
                    <div>Topik yang Anda ikuti pada semua pertemuan</div>

                    <Table striped bordered hover responsive size="sm" className="mt-4">
                        <thead>
                            <tr align="center">
                                <th>Pertemuan Ke</th>
                                <th>Topik</th>
                            </tr>
                        </thead>
                        <tbody>
                            {listTopik.length > 0 ? (
                                listTopik.map((data, index) => (
                                    <tr key={index} align="center">
                                        <td>{data?.pertemuan.pertemuan_ke}</td>
                                        <td>{data.topik_pribadi}</td>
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
                    <Button variant="secondary" size="sm" onClick={handleClose}>
                        Keluar
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default ModalListTopik;