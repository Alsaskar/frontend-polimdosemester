import { Col, Container, Row, Spinner, Card, Form, Table, Button } from "react-bootstrap"
import Header from "../../templates/dashboard/Header"
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { getUserData } from "../../redux/slices/authSlice";
import axios from "axios";
import { urlApi } from "../../config";
import { Link } from "react-router-dom";
import SidebarAdmin from "../../templates/dashboard/SidebarAdmin";
import ModalAddMatkul from "./ModalAddMatkul";
import DynamicPagination from "../../components/DynamicPagination";
import ModalDelete from "./ModalDelete";
import { FaEdit, FaTrash } from "react-icons/fa";
import ModalEditMatkul from "./ModalEditMatkul";

const Layout = () => {
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.auth);

    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const [listMatkul, setListMatkul] = useState([])

    const [search, setSearch] = useState("")
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [page, setPage] = useState(1);

    const [selectedData, setSelectedData] = useState([])

    const [showModalMatkul, setShowModalMatkul] = useState(false)
    const _handleShowModalAddMatkul = () => setShowModalMatkul(true)
    const _handleCloseModalAddMatkul = () => setShowModalMatkul(false)

    const [showModalEdit, setShowModalEdit] = useState(false)
    const _handleShowModalEditMatkul = () => setShowModalEdit(true)
    const _handleCloseModalEditMatkul = () => setShowModalEdit(false)

    const [showModalDelete, setShowModalDelete] = useState(false)
    const _handleShowModalDeleteMatkul = () => setShowModalDelete(true)
    const _handleCloseModalDeleteMatkul = () => setShowModalDelete(false)

    // jumlah item per page
    const itemsPerPage = 10;

    const handlePageChange = (pageNumber) => {
        setPage(pageNumber);
    };

    const _dataMatkul = async () => {
        const res = await axios.get(`${urlApi}/matkul?search=${search}&page=${page}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListMatkul(res.data.result)
        setCurrentPage(res.data.currentPage)
        setTotalPages(res.data.totalPages)
    }

    useEffect(() => {
        _dataMatkul()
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

            <ModalAddMatkul
                show={showModalMatkul}
                handleClose={_handleCloseModalAddMatkul}
                onSuccess={_dataMatkul}
            />

            <ModalDelete
                show={showModalDelete}
                handleClose={_handleCloseModalDeleteMatkul}
                onSuccess={_dataMatkul}
                data={selectedData}
            />

            <ModalEditMatkul
                show={showModalEdit}
                handleClose={_handleCloseModalEditMatkul}
                onSuccess={_dataMatkul}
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

                            <h3>Data Mata Kuliah</h3>
                            <div>Data Matkul yang tersedia</div>

                            <button onClick={_handleShowModalAddMatkul} className="btn btn-primary btn-sm mt-2">Tambah Matkul</button><hr />

                            <div className="row">
                                <div className="col-md-4">
                                    <Form.Control
                                        type="text"
                                        placeholder="Cari Mata Kuliah"
                                        onChange={(e) => {
                                            setSearch(e.target.value)
                                        }}
                                        id="matkul"
                                    />
                                </div>
                            </div>

                            <div className="card mt-3">
                                <div className="card-body">
                                    <Table striped bordered hover responsive size="sm" className="mt-4">
                                        <thead>
                                            <tr align="center">
                                                <th>#</th>
                                                <th>Matkul</th>
                                                <th>Dosen Pengajar</th>
                                                <th>NIP</th>
                                                <th>Prodi</th>
                                                <th>Semester</th>
                                                <th>Opsi</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {listMatkul.length > 0 ? (
                                                listMatkul.map((data, index) => (
                                                    <tr key={index} align="center">
                                                        <td>{index + 1}</td>
                                                        <td>{data.namaMatkul}</td>
                                                        <td>{data.namaDosenPengajar}</td>
                                                        <td>{data.nipDosenPengajar}</td>
                                                        <td>{data.prodi}</td>
                                                        <td>{data.semester}</td>
                                                        <td>
                                                            <Button
                                                                variant="primary"
                                                                size="sm"
                                                                onClick={() => {
                                                                    setSelectedData(data)
                                                                    _handleShowModalEditMatkul()
                                                                }}
                                                                title="Edit"
                                                            >
                                                                <FaEdit />
                                                            </Button>{" "}

                                                            <Button
                                                                variant="danger"
                                                                size="sm"
                                                                onClick={() => {
                                                                    setSelectedData(data)
                                                                    _handleShowModalDeleteMatkul()
                                                                }}
                                                                title="Hapus"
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
                            </div>

                        </div>
                    </Col>
                </Row>
            </Container>
        </>
    )
}

export default Layout;