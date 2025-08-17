import { Col, Container, Row, Spinner, Card, Form, Table } from "react-bootstrap"
import Header from "../../templates/dashboard/Header"
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { getUserData } from "../../redux/slices/authSlice";
import axios from "axios";
import { urlApi } from "../../config";
import SidebarDosen from "../../templates/dashboard/SidebarDosen";
import { Link, useParams } from "react-router-dom";
import { formatTanggal } from "../../utils/utilHook"
import ModalAbsen from "./ModalAbsen";

const Layout = () => {
    const { pertemuanId } = useParams()
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.auth);

    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const [listMahasiswa, setListMahasiswa] = useState([])
    const [dataPertemuan, setDataPertemuan] = useState(null)
    const [selectedData, setSelectedData] = useState(null)

    const [showModalAbsen, setShowModalAbsen] = useState(false)
    const _handleShowModalAbsen = () => setShowModalAbsen(true)
    const _handleCloseModalAbsen = () => setShowModalAbsen(false)

    const getStatusKehadiran = (absensi) => {
        if (!absensi || absensi.length === 0) return 'Belum Absen';
        if (!absensi[0].statusAbsen) return 'Belum Hadir';

        return absensi[0].statusAbsen;
    }

    const getStatusStyle = (absensi) => {
        const status = getStatusKehadiran(absensi).toLowerCase();

        switch (status) {
            case 'hadir':
                return { color: 'green', fontWeight: 'bold' };
            case 'izin':
                return { color: 'blue', fontWeight: 'bold' };
            case 'alpa':
            case 'belum absen':
            case 'belum hadir':
                return { color: 'red', fontWeight: 'bold' };
            default:
                return {};
        }
    }

    const _fetchDataMatkul = async () => {
        const res = await axios.get(`${urlApi}/pertemuan/kehadiran/${pertemuanId}?dosenId=${user?.user.id}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListMahasiswa(res.data.result)
        setDataPertemuan(res.data.pertemuan)
    }

    useEffect(() => {
        _fetchDataMatkul()
    }, [pertemuanId, user])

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
                data={dataPertemuan}
                mahasiswaId={selectedData?.mahasiswaId}
                handleClose={_handleCloseModalAbsen}
                onSuccess={_fetchDataMatkul}
            />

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

                            <h4>Data Kehadiran</h4>
                            <div>Mahasiswa yang mengikuti Semester Antara pada Matkul <b>{dataPertemuan?.matkul.namaMatkul}</b> di <b>Pertemuan Ke {dataPertemuan?.pertemuan_ke}</b></div>

                            <h6 className="mt-2">Tanggal Pertemuan : {formatTanggal(dataPertemuan?.tanggal_pertemuan || '0000-00-00')}</h6><hr />

                            <div className="row">
                                <div className="col-md-2 col-6">
                                    <Link to="/dosen/manage-pertemuan" className="btn btn-danger w-100">Kembali</Link>
                                </div>
                            </div>

                            <Table striped bordered hover responsive size="sm" className="mt-3">
                                <thead>
                                    <tr align="center">
                                        <th>#</th>
                                        <th>Mahasiswa</th>
                                        <th>NIM</th>
                                        <th>Status Kehadiran</th>
                                        <th>Opsi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {listMahasiswa.length > 0 ? (
                                        listMahasiswa.map((data, index) => (
                                            <tr key={index} align="center">
                                                <td>{index + 1}</td>
                                                <td>{data.namaMahasiswa}</td>
                                                <td>{data.nim}</td>
                                                <td style={getStatusStyle(data.absensi)}>
                                                    {getStatusKehadiran(data.absensi)}

                                                    {getStatusKehadiran(data.absensi) !== 'hadir' && (
                                                        <>
                                                            .&nbsp;
                                                            <Link onClick={() => {
                                                                setSelectedData(data)
                                                                _handleShowModalAbsen()
                                                            }} style={{textDecoration: 'none'}}>
                                                                Munculkan QR Code
                                                            </Link>
                                                        </>
                                                    )}
                                                </td>
                                                <td>
                                                    {data.statusAbsen === null && (
                                                        <Link onClick={() => {
                                                            console.log("klik")
                                                        }} style={{ textDecoration: 'none' }}>Lihat Topik</Link>
                                                    )}

                                                    {/* {data.statusAbsen === null && (
                                                        <div>-</div>
                                                    )} */}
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
                    </Col>
                </Row>
            </Container>
        </>
    )
}

export default Layout;