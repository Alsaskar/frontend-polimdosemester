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
import { FaPlus, FaTrash } from "react-icons/fa";
import DynamicPagination from '../../components/DynamicPagination'
import ModalDelete from "./ModalDelete";

const Layout = () => {
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.auth);

    const [search, setSearch] = useState("")
    const [listMahasiswa, setListMahasiswa] = useState([])
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [page, setPage] = useState(1);

    const [selectedData, setSelectedData] = useState([])

    // jumlah item per page
    const itemsPerPage = 10;

    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    // Show Modal
    const [showModalAdd, setShowModalAdd] = useState(false)
    const _handleShowModalAdd = () => setShowModalAdd(true)
    const _handleCloseModalAdd = () => setShowModalAdd(false)

    // Show Modal Delete
    const [showModalDelete, setShowModalDelete] = useState(false)
    const _handleShowModalDelete = () => setShowModalDelete(true)
    const _handleCloseModalDelete = () => setShowModalDelete(false)

    const handlePageChange = (pageNumber) => {
        setPage(pageNumber);
    };

    useEffect(() => {
        if (!user && !loading) {
            dispatch(getUserData())
        }
    }, [dispatch, user, loading])

    const _listDataMahasiswa = async () => {
        const res = await axios.get(`${urlApi}/user/mahasiswa?search=${search}&page=${page}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListMahasiswa(res.data.result)
        setCurrentPage(res.data.currentPage)
        setTotalPages(res.data.totalPages)
    }

    useEffect(() => {
        _listDataMahasiswa()
    }, [search, page])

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
                handleClose={_handleCloseModalAdd}
                onSuccess={_listDataMahasiswa}
            />

            <ModalDelete
                data={selectedData}
                show={showModalDelete}
                handleClose={_handleCloseModalDelete}
                onSuccess={_listDataMahasiswa}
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

                            <h2>Kelola Data Mahasiswa</h2>
                            <div>Silahkan mengelola Akun Mahasiswa pada sistem ini</div>

                            <button className="btn btn-primary mt-2" onClick={_handleShowModalAdd}><FaPlus /> Tambah Mahasiswa</button><hr />

                            <Table striped bordered hover responsive size="sm" className="mt-4">
                                <thead>
                                    <tr align="center">
                                        <th>#</th>
                                        <th>Nama Lengkap</th>
                                        <th>NIM</th>
                                        <th>Email</th>
                                        <th>Prodi</th>
                                        <th>Opsi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {listMahasiswa.length > 0 ? (
                                        listMahasiswa.map((data, index) => (
                                            <tr key={index} align="center">
                                                <td>{index + 1}</td>
                                                <td>{data.fullname}</td>
                                                <td>{data.username}</td>
                                                <td>{data.email}</td>
                                                <td>{data.prodi}</td>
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

                            {/* Pagination */}
                            <DynamicPagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                handlePageChange={handlePageChange}
                            />

                        </div>
                    </Col>
                </Row>
            </Container>
        </>
    )
}

export default Layout;