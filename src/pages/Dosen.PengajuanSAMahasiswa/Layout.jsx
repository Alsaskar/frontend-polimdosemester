import { Col, Container, Row, Spinner, Card, Form, Table, Button } from "react-bootstrap"
import Header from "../../templates/dashboard/Header"
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { getUserData } from "../../redux/slices/authSlice";
import axios from "axios";
import { urlApi } from "../../config";
import { Link } from "react-router-dom";
import SidebarDosen from "../../templates/dashboard/SidebarDosen";
import DynamicPagination from "../../components/DynamicPagination";
import { formatTanggal } from "../../utils/utilHook";
import { FaCheck, FaTimes } from "react-icons/fa";
import ModalAprrove from "./ModalApprove";
import ModalReject from "./ModalReject";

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

    // data pengajuan
    const _dataPengajuanMahasiswa = async () => {
        const res = await axios.get(`${urlApi}/semester-antara/pengajuan-mahasiswa?dosenId=${user.user.id}&search=${search}&page=${page}`, {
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
        _dataPengajuanMahasiswa();
    }, [user, page, search])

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

            <Container fluid>
                <Row>
                    {/* Sidebar (Desktop/Latop) */}
                    <Col md={3} lg={2} className="p-0 d-none d-lg-block">
                        <SidebarDosen show={show} handleClose={handleClose} dataUser={user} mobile={false} />
                    </Col>

                    {/* Mobile (HP) */}
                    <SidebarDosen show={show} handleClose={handleClose} dataUser={user} mobile />

                    {/* Konten Utama */}
                    <Col sm={12} md={9} lg={10}>
                        {/* Konten Utama */}
                        <div className="main-content">

                            <h3>Data Pendaftaran SA Mahasiswa</h3>
                            <div>Dibawah ini adalah data Mahasiswa yang mendaftar untuk mengikuti SA pada Anda.</div><hr />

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
                                                <th>Matkul</th>
                                                <th>Semester</th>
                                                <th>Prodi</th>
                                                <th>Nilai Lama</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {listSA.length > 0 ? (
                                                listSA.map((data, index) => (
                                                    <tr key={index} align="center">
                                                        <td>{index + 1}</td>
                                                        <td>{data.namaMahasiswa}</td>
                                                        <td>{data.nim}</td>
                                                        <td>{data.matkul}</td>
                                                        <td>{data.semester}</td>
                                                        <td>{data.prodi}</td>
                                                        <td>{data.nilaiLama}</td>
                                                        <td>{data.status === 'proses' ? <font color="blue">Menunggu Persetujuan...</font> : data.status === 'diterima' ? <font color="green">Diterima</font> : <font color="red">Ditolak</font>}</td>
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