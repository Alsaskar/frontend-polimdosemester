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
import { formatTanggalJam } from "../../utils/utilHook";
import DynamicPagination from '../../components/DynamicPagination'
import { FaEdit, FaTrash } from "react-icons/fa";
import ModalDelete from "./ModalDelete";
import ModalEdit from "./ModalEdit";

const Layout = () => {
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.auth);

    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const [selectedData, setSelectedData] = useState([])

    const [showModalAdd, setShowModalAdd] = useState(false)
    const _handleShowModalAdd = () => setShowModalAdd(true)
    const _handleCloseModalAdd = () => setShowModalAdd(false)

    const [showModalEdit, setShowModalEdit] = useState(false)
    const _handleShowModalEdit = () => setShowModalEdit(true)
    const _handleCloseModalEdit = () => setShowModalEdit(false)

    const [showModalDelete, setShowModalDelete] = useState(false)
    const _handleShowModalDelete = () => setShowModalDelete(true)
    const _handleCloseModalDelete = () => setShowModalDelete(false)

    const [listPengumuman, setListPengumuman] = useState([])
    const [search, setSearch] = useState("")
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [page, setPage] = useState(1);

    // jumlah item per page
    const itemsPerPage = 10;

    const handlePageChange = (pageNumber) => {
        setPage(pageNumber);
    };

    const _dataPengumuman = async () => {
        const res = await axios.get(`${urlApi}/pengumuman?search=${search}&page=${page}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListPengumuman(res.data.result)
        setCurrentPage(res.data.currentPage)
        setTotalPages(res.data.totalPages)
    }

    useEffect(() => {
        _dataPengumuman()
    }, [search, page])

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
                userId={user.user.id}
                handleClose={_handleCloseModalAdd}
                onSuccess={_dataPengumuman}
            />

            <ModalEdit 
                show={showModalEdit}
                data={selectedData}
                handleClose={_handleCloseModalEdit}
                onSuccess={_dataPengumuman}
            />

            <ModalDelete 
                show={showModalDelete}
                data={selectedData}
                handleClose={_handleCloseModalDelete}
                onSuccess={_dataPengumuman}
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
                                    <h4>Data Pengumuman</h4>
                                    <div>Pengumuman yang telah dibuat</div>

                                    <div className="row mt-3">
                                        <div className="col-md-3">
                                            <Button variant="primary" className="w-100" onClick={_handleShowModalAdd}>Buat Pengumuman</Button>
                                        </div>
                                    </div><hr />

                                    <div className="row">
                                        <div className="col-md-6">
                                            <Form.Control
                                                type="text"
                                                placeholder="Cari Judul Pengumuman"
                                                onChange={(e) => {
                                                    setSearch(e.target.value)
                                                }}
                                                id="judul"
                                            />
                                        </div>
                                    </div>

                                    <Table striped bordered hover responsive size="sm" className="mt-3">
                                        <thead>
                                            <tr align="center">
                                                <th>#</th>
                                                <th>Judul</th>
                                                <th>Kategori</th>
                                                <th>Tanggal</th>
                                                <th>Option</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {listPengumuman.length > 0 ? (
                                                listPengumuman.map((data, index) => (
                                                    <tr key={index} align="center">
                                                        <td>{index + 1}</td>
                                                        <td>{data.judul}</td>
                                                        <td>{data.kategori}</td>
                                                        <td>{formatTanggalJam(data.tglCreate)}</td>
                                                        <td>

                                                            <Button
                                                                className="btn btn-primary btn-sm"
                                                                title="Edit"
                                                                onClick={() => {
                                                                    setSelectedData(data)
                                                                    _handleShowModalEdit()
                                                                }}
                                                            >
                                                                <FaEdit />
                                                            </Button>{" "}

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
                                                        Belum ada data
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </Table>

                                    {/* Pagination */}
                                    <DynamicPagination
                                        currentPage={currentPage}
                                        totalPages={totalPages}
                                        handlePageChange={handlePageChange}
                                    />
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