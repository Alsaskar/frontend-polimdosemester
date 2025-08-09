import { Col, Container, Row, Spinner } from "react-bootstrap"
import Header from "../../templates/dashboard/Header"
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { getUserData } from "../../redux/slices/authSlice";
import axios from "axios";
import { urlApi } from "../../config";
import { Link } from "react-router-dom";
import SidebarMahasiswa from "../../templates/dashboard/SidebarMahasiswa";
import DynamicPagination from "../../components/DynamicPagination";

const Layout = () => {
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.auth);

    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const [listPengumuman, setListPengumuman] = useState([])
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [page, setPage] = useState(1);

    // jumlah item per page
    const itemsPerPage = 10;

    const handlePageChange = (pageNumber) => {
        setPage(pageNumber);
    };

    const _dataPengumuman = async () => {
        const res = await axios.get(`${urlApi}/pengumuman?page=${page}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListPengumuman(res.data.result)
        setCurrentPage(res.data.currentPage)
        setTotalPages(res.data.totalPages)
    }

    const [statusJadwal, setJadwal] = useState('belum_tersedia');

    useEffect(() => {
        const _jadwal = async () => {
            const res = await axios.get(`${urlApi}/jadwal/get-data`)

            setJadwal(res.data.statusJadwal)
        }

        _jadwal()
    }, [])

    useEffect(() => {
        _dataPengumuman()
    }, [page])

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

    const borderColors = ['success', 'primary'];

    return (
        <>
            <Header showSidebar={handleShow} namaUser={user.user.fullname} />

            <Container fluid>
                <Row>
                    {/* Sidebar (Desktop/Latop) */}
                    <Col md={3} lg={2} className="p-0 d-none d-lg-block">
                        <SidebarMahasiswa show={show} handleClose={handleClose} dataUser={user} mobile={false} />
                    </Col>

                    {/* Mobile (HP) */}
                    <SidebarMahasiswa show={show} handleClose={handleClose} dataUser={user} mobile />

                    {/* Konten Utama */}
                    <Col sm={12} md={9} lg={10}>
                        {/* Konten Utama */}
                        <div className="main-content">
                            <h1>Hai, {user.user.fullname}</h1>
                            <div>Anda Masuk Sebagai Mahasiswa </div><hr />

                            {/* Validasi status jadwal SA */}
                            {statusJadwal === 'belum_tersedia' && (
                                <div className="alert alert-danger">
                                    Jadwal Semester Antara belum tersedia
                                </div>
                            )}

                            {statusJadwal === 'ditutup' && (
                                <div className="alert alert-warning">
                                    Semester Antara <strong>belum dibuka</strong>.
                                </div>
                            )}

                            {statusJadwal === 'dibuka' && (
                                <div className="alert alert-success">
                                    Semester Antara sedang dibuka.{" "}
                                    <Link to={"/mahasiswa/semester-antara"} className="alert-link" style={{ textDecoration: 'none' }}>Daftar SA Sekarang</Link>
                                </div>
                            )}

                            <div id="pengumuman" className="mt-4">
                                <h5>Pengumuman</h5>
                            </div>

                            <div className="row mt-3 mb-3">
                                {listPengumuman.map((item, index) => {
                                    const borderColor = borderColors[index % borderColors.length]; // ambil warna secara berurutan
                                    return (
                                        <div className="col-md-6 mb-3" key={index}>
                                            <div className={`card border-${borderColor}`}>
                                                <div className="card-body">
                                                    <h4>{item.judul}</h4>
                                                    <span>{item.isi}</span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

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