import { Col, Container, Row, Spinner, Card, Form, Button, Table } from "react-bootstrap"
import Header from "../../templates/dashboard/Header"
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { getUserData } from "../../redux/slices/authSlice";
import axios from "axios";
import { urlApi } from "../../config";
import { Link } from "react-router-dom";
import SidebarAdmin from "../../templates/dashboard/SidebarAdmin";
import ModalAdd from "./ModalAdd";
import ModalDelete from "./ModalDelete";
import { FaTrash } from "react-icons/fa";

const Layout = () => {
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.auth);

    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const [listKategori, setListKategori] = useState([])
    const [selectedData, setSelectedData] = useState([])

    const [showModalAdd, setShowModalAdd] = useState(false)
    const _handleShowModal = () => setShowModalAdd(true)
    const _handleCloseModal = () => setShowModalAdd(false)

    const [showModalDelete, setShowModalDelete] = useState(false)
    const _handleShowModalDelete = () => setShowModalDelete(true)
    const _handleCloseModalDelete = () => setShowModalDelete(false)

    const _dataKategori = async () => {
        const res = await axios.get(`${urlApi}/pengumuman/list-kategori`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListKategori(res.data.result)
    }

    useEffect(() => {
        _dataKategori()
    }, [])

    useEffect(() => {
        if (!user && !loading) {
            dispatch(getUserData())
        }
    }, [dispatch, user, loading])

    if (loading) {
        return <center><Spinner size="lg" className="mt-5" /></center>
    }

    // Pastikan user tidak null sebelum mengaksesnya
    if (!user) {
        return <p>No user data available.</p>; // jika user null, tampilkan pesan ini
    }

    return (
        <>
            <Header showSidebar={handleShow} namaUser={user.user.fullname} />

            <ModalAdd
                show={showModalAdd}
                handleClose={_handleCloseModal}
                onSuccess={_dataKategori}
            />

            <ModalDelete 
                show={showModalDelete}
                handleClose={_handleCloseModalDelete}
                onSuccess={_dataKategori}
                data={selectedData}
            />

            <Container fluid>
                <Row>
                    {/* Sidebar (Desktop/Latop) */}
                    <Col md={3} lg={2} className="p-0 d-none d-lg-block">
                        <SidebarAdmin show={show} handleClose={handleClose} dataUser={user} mobile={false} />
                    </Col>

                    {/* Mobile (HP) */}
                    <SidebarAdmin show={show} handleClose={handleClose} dataUser={user} mobile />

                    {/* Konten Utama */}
                    <Col sm={12} md={9} lg={10}>
                        {/* Konten Utama */}
                        <div className="main-content">

                            <div className="card">
                                <div className="card-body">
                                    <h4>Data Kategori Pengumuman</h4>
                                    <div>Pengumuman Kategori yang telah dibuat</div>

                                    <div className="row mt-3">
                                        <div className="col-md-3">
                                            <Button variant="primary" className="w-100" onClick={_handleShowModal}>Buat Kategori</Button>
                                        </div>
                                    </div><hr />

                                    <Table striped bordered hover responsive size="sm" className="mt-4">
                                        <thead>
                                            <tr align="center">
                                                <th>#</th>
                                                <th>Nama Kategori</th>
                                                <th>Opsi</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {listKategori.length > 0 ? (
                                                listKategori.map((data, index) => (
                                                    <tr key={index} align="center">
                                                        <td>{index + 1}</td>
                                                        <td>{data.namaKategori}</td>
                                                        <td>
                                                            <Button
                                                                variant="danger"
                                                                size="sm"
                                                                onClick={() => {
                                                                    setSelectedData(data)
                                                                    _handleShowModalDelete()
                                                                }}
                                                                title="Delete"
                                                            >
                                                                <FaTrash />
                                                            </Button>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="9" align="center">
                                                        Tidak ada data
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </Table>
                                </div>
                            </div>

                        </div>
                    </Col>
                </Row>
            </Container>
        </>
    )
}

export default Layout;