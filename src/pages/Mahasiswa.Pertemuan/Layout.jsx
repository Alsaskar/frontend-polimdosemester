import { Button, Col, Container, Row, Spinner, Table } from "react-bootstrap"
import Header from "../../templates/dashboard/Header"
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { getUserData } from "../../redux/slices/authSlice";
import axios from "axios";
import { urlApi } from "../../config";
import { Link, useParams, useSearchParams } from "react-router-dom";
import SidebarMahasiswa from "../../templates/dashboard/SidebarMahasiswa";
import { formatTanggal } from "../../utils/utilHook";
import ModalAbsen from "./ModalAbsen";
import ModalListTopik from "./ModalListTopik";

const Layout = () => {
    const dispatch = useDispatch();
    const { jadwalId } = useParams()
    const [searchParams] = useSearchParams();
    const matkul = searchParams.get("matkul");
    const { user, loading } = useSelector((state) => state.auth);

    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const [statusJadwal, setJadwal] = useState('belum_tersedia');
    const [listPertemuan, setListPertemuan] = useState([])
    const [dataMatkul, setDataMatkul] = useState(null)
    const [selectedData, setSelectedData] = useState(null)

    const [showModalAbsen, setShowModalAbsen] = useState(false)
    const _handleShowModalAbsen = () => setShowModalAbsen(true)
    const _handleCloseModalAbsen = () => setShowModalAbsen(false)

    const [showModalTopik, setShowModalTopik] = useState(false)
    const _handleShowModalTopik = () => setShowModalTopik(true)
    const _handleCloseModalTopik = () => setShowModalTopik(false)

    const _dataPertemuan = async () => {
        const res = await axios.get(`${urlApi}/pertemuan/mahasiswa/${jadwalId}?namaMatkul=${matkul}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListPertemuan(res.data.result)
        setDataMatkul(res.data.matkul)
    }

    useEffect(() => {
        _dataPertemuan()
    }, [jadwalId])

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

            <ModalAbsen
                show={showModalAbsen}
                data={selectedData}
                dataUser={user.user}
                handleClose={_handleCloseModalAbsen}
                onSuccess={_dataPertemuan}
            />

            <ModalListTopik
                show={showModalTopik}
                dataUser={user.user}
                handleClose={_handleCloseModalTopik}
            />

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

                            <h4>Pertemuan Semester Antara</h4>
                            <div>Silahkan melakukan Absensi pada setiap pertemuan untuk Matkul <b>{dataMatkul?.namaMatkul}</b></div><hr />

                            <div className="row">
                                <div className="col-md-2 col-4">
                                    <Link to="/mahasiswa/semester-antara" className="btn btn-danger w-100 mb-2">
                                        Kembali
                                    </Link>
                                </div>
                                <div className="col-md-3 col-4">
                                    <Button onClick={() => {
                                        _handleShowModalTopik()
                                    }} className="btn btn-primary w-100 mb-2">
                                        Lihat Semua Topik
                                    </Button>
                                </div>
                            </div>

                            <Table striped bordered hover responsive size="sm" className="mt-2">
                                <thead>
                                    <tr align="center">
                                        <th>Pertemuan Ke</th>
                                        <th>Tanggal Pertemuan</th>
                                        <th>Opsi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {listPertemuan.length > 0 ? (
                                        listPertemuan.map((data, index) => (
                                            <tr key={index} align="center">
                                                <td>{data.pertemuan_ke}</td>
                                                <td>{formatTanggal(data.tanggal_pertemuan || '0000-00-00')}</td>
                                                <td>
                                                    <Link
                                                        to={`?matkul=${matkul}`}
                                                        onClick={() => {
                                                            setSelectedData(data)
                                                            _handleShowModalAbsen()
                                                        }} style={{ textDecoration: 'none' }}
                                                    >
                                                        Cek Absensi
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="9" align="center">
                                                Belum ada pertemuan
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </Table>

                        </div>
                    </Col>
                </Row>
            </Container>
        </>
    )
}

export default Layout;