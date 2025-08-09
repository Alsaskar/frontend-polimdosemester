import { Col, Container, Row, Spinner, Card, Form, Table, Button } from "react-bootstrap"
import Header from "../../templates/dashboard/Header"
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { getUserData } from "../../redux/slices/authSlice";
import axios from "axios";
import { urlApi } from "../../config";
import SidebarAdmin from "../../templates/dashboard/SidebarAdmin";
import DynamicPagination from "../../components/DynamicPagination";
import ModalViewDetail from "./ModalViewDetail";
import { Link } from "react-router-dom";
import { formatTanggal } from "../../utils/utilHook";

const Layout = () => {
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.auth);

    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const [search, setSearch] = useState("")
    const [listSA, setListSA] = useState([])
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [page, setPage] = useState(1);

    const [selectedData, setSelectedData] = useState([])

    const [showModalView, setShowModalView] = useState(false)
    const _handleShowModalView = () => setShowModalView(true)
    const _handleCloseModalView = () => setShowModalView(false)

    // data mahasiswa SA
    const _dataSA = async () => {
        const res = await axios.get(`${urlApi}/semester-antara/mahasiswa-sa?search=${search}&page=${page}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListSA(res.data.result)
        setCurrentPage(res.data.currentPage)
        setTotalPages(res.data.totalPages)
    }

    const handlePageChange = (pageNumber) => {
        setPage(pageNumber);
    };

    useEffect(() => {
        _dataSA();
    }, [page, search])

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

            <ModalViewDetail 
                show={showModalView}
                data={selectedData}
                handleClose={_handleCloseModalView}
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

                            <h3>Mahasiswa Yang Mengikuti SA</h3>
                            <div>Mahasiswa yang telah diterima untuk mengikuti Semester Antara</div><hr />

                            <div className="card">
                                <div className="card-body">

                                    <div className="row mb-1">
                                        <div className="col-md-4 col-4">
                                            <Form.Control
                                                type="text"
                                                placeholder="Cari Nama Mahasiswa atau NIM..."
                                                id="search"
                                                value={search}
                                                onChange={(e) => setSearch(e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    <Table striped bordered hover responsive size="sm" className="mt-2">
                                        <thead>
                                            <tr align="center">
                                                <th>#</th>
                                                <th>Mahasiswa</th>
                                                <th>NIM</th>
                                                <th>Dosen</th>
                                                <th>Matkul</th>
                                                <th>Semester</th>
                                                <th>Prodi</th>
                                                <th>Nilai Lama</th>
                                                <th>Waktu Perbaikan</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {listSA.length > 0 ? (
                                                listSA.map((data, index) => (
                                                    <tr key={index} align="center">
                                                        <td>{index + 1}</td>
                                                        <td><Link style={{textDecoration: 'none'}} onClick={() => {
                                                            setSelectedData(data)
                                                            _handleShowModalView()
                                                        }}>{data.namaMahasiswa}</Link></td>
                                                        <td>{data.nim}</td>
                                                        <td>{data.namaDosen}</td>
                                                        <td>{data.matkul}</td>
                                                        <td>{data.semester}</td>
                                                        <td>{data.prodi}</td>
                                                        <td>{data.nilaiLama}</td>
                                                        <td>{data.dariTanggal !== null && data.sampaiTanggal !== null ? `${formatTanggal(data.dariTanggal)} - ${formatTanggal(data.sampaiTanggal)}` : '-'}</td>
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