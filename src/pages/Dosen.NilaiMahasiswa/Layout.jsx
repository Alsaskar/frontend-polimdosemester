import { Col, Container, Row, Spinner, Card, Form, Table } from "react-bootstrap"
import Header from "../../templates/dashboard/Header"
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { getUserData } from "../../redux/slices/authSlice";
import axios from "axios";
import { urlApi } from "../../config";
import SidebarDosen from "../../templates/dashboard/SidebarDosen";
import { formatTanggal } from "../../../../backend/src/config/utils";
import { Link } from "react-router-dom";

const Layout = () => {
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.auth);

    const [listSA, setListSA] = useState([])

    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const _fetchData = async () => {
        const res = await axios.get(`${urlApi}/semester-antara/list-dosen/${user?.user.id}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListSA(res.data.result)
    }

    useEffect(() => {
        _fetchData()
    }, [user])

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

                            <h4>Ubah Nilai Mahasiswa</h4>
                            <div>Silahkan ubah nilai Mahasiswa yang telah mengikuti SA pada Anda</div><hr />

                            {listSA.length > 0 ?
                                <div className="row">
                                    {listSA.map((data, index) => {
                                        return <div className="col-md-4">
                                            <div className="card">
                                                <div className="card-body">
                                                    <center>
                                                        <img
                                                            src={`https://ui-avatars.com/api/?name=${data.namaMahasiswa}`}
                                                            alt="Avatar"
                                                            className="rounded-circle"
                                                            width="90"
                                                            height="90"
                                                        />
                                                    </center>

                                                    <h3 className="text-center mt-3">{data.namaMahasiswa}</h3>
                                                    <h5 className="text-center">{data.nim}</h5><hr />

                                                    <div>Matkul: <b>{data.matkul}</b></div>
                                                    <div>Perbaikan: <b><i>{formatTanggal(data.dariTanggal || '0000-00-00')}</i></b> - <b><i>{formatTanggal(data.sampaiTanggal || '0000-00-00')}</i></b></div>
                                                    <div>Prodi: <b>{data.prodi}</b></div><hr />

                                                    <div className="row">
                                                        <div className="col-md-6">
                                                            <Link to={`/dosen/ubah-nilai?mahasiswaId=${data.mahasiswaId}&jadwalId=${data.jadwalId}&matkul=${data.matkul}`} className="btn btn-success w-100">Ubah Nilai</Link>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        <br /></div>
                                    })}

                                </div>
                                :
                                <div>Belum ada Mahasiswa yang ikut Semester Antara</div>
                            }

                        </div>
                    </Col>
                </Row>
            </Container>
        </>
    )
}

export default Layout;