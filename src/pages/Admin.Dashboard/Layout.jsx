import { Col, Container, Row, Spinner, Card, Form } from "react-bootstrap"
import Header from "../../templates/dashboard/Header"
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { getUserData } from "../../redux/slices/authSlice";
import axios from "axios";
import { urlApi } from "../../config";
import { Link } from "react-router-dom";
import SidebarAdmin from "../../templates/dashboard/SidebarAdmin";

const Layout = () => {
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.auth);

    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const [totalDosen, setTotalDosen] = useState(0)
    const [totalMahasiswa, setTotalMahasiswa] = useState(0)

    const [statusJadwal, setJadwal] = useState('belum_tersedia');

    useEffect(() => {
        const _jadwal = async () => {
            const res = await axios.get(`${urlApi}/jadwal/get-data`)

            setJadwal(res.data.statusJadwal)
        }

        _jadwal()
    }, [])

    useEffect(() => {
        if (!user && !loading) {
            dispatch(getUserData())
        }
    }, [dispatch, user, loading])

    useEffect(() => {
        const _totalDataUser = async () => {
            const res = await axios.get(`${urlApi}/user/count-data`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            })

            setTotalDosen(res.data.totalDosen)
            setTotalMahasiswa(res.data.totalMahasiswa)
        }

        _totalDataUser()
    }, [])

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
                        <SidebarAdmin show={show} handleClose={handleClose} dataUser={user} mobile={false} />
                    </Col>

                    {/* Mobile (HP) */}
                    <SidebarAdmin show={show} handleClose={handleClose} dataUser={user} mobile />

                    {/* Konten Utama */}
                    <Col sm={12} md={9} lg={10}>
                        {/* Konten Utama */}
                        <div className="main-content">
                            <h1>Hai, {user?.user?.fullname}</h1>
                            <div>Anda Masuk Sebagai Admin </div><hr />

                            {/* Validasi status jadwal SA */}
                            {statusJadwal === 'belum_tersedia' && (
                                <div className="alert alert-danger">
                                    Jadwal Semester Antara belum tersedia.{" "}
                                    <Link to={'/admin/jadwal-sa'} className="alert-link" style={{ textDecoration: 'none' }}>
                                        Buat Jadwal
                                    </Link>
                                </div>
                            )}

                            {statusJadwal === 'ditutup' && (
                                <div className="alert alert-warning">
                                    Semester Antara <strong>belum dibuka</strong>.{" "}
                                    <Link to={'/admin/jadwal-sa'} className="alert-link" style={{ textDecoration: 'none' }}>
                                        Buat Jadwal Baru
                                    </Link>
                                </div>
                            )}

                            {statusJadwal === 'dibuka' && (
                                <div className="alert alert-success">
                                    Semester Antara sedang dibuka.
                                </div>
                            )}

                            {/* Cards Section */}
                            <Row>
                                {/* Total Omset */}
                                <Col md={4}>
                                    <Card className="mb-4 shadow-sm" style={{ borderLeft: '5px solid black' }}>
                                        <Card.Body>
                                            <Card.Title>Total Mahasiswa</Card.Title>
                                            <Card.Text style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                                                {totalMahasiswa}
                                            </Card.Text>
                                        </Card.Body>
                                    </Card>
                                </Col>

                                {/* Total Karyawan */}
                                <Col md={4}>
                                    <Card className="mb-4 shadow-sm" style={{ borderLeft: '5px solid #007bff' }}>
                                        <Card.Body>
                                            <Card.Title>Total Dosen</Card.Title>
                                            <Card.Text style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                                                {totalDosen}
                                            </Card.Text>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            </Row>

                        </div>
                    </Col>
                </Row>
            </Container>
        </>
    )
}

export default Layout;