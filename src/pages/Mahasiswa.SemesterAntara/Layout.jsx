import { Button, Col, Container, Row, Spinner, Table } from "react-bootstrap"
import Header from "../../templates/dashboard/Header"
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { getUserData } from "../../redux/slices/authSlice";
import axios from "axios";
import { urlApi } from "../../config";
import SidebarMahasiswa from "../../templates/dashboard/SidebarMahasiswa";
import ModalAjukanSA from "./ModalAjukanSA";
import { formatTanggal } from "../../utils/utilHook";
import ModalDelete from "./ModalDelete";
import { FaTrash } from "react-icons/fa";
import { Link } from "react-router-dom";

const Layout = () => {
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.auth);

    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const [selectedData, setSelectedData] = useState([])

    const [showModalAjukan, setShowModalAjukan] = useState(false)
    const _handleShowModalAJukan = () => setShowModalAjukan(true)
    const _handleCloseModalAjukan = () => setShowModalAjukan(false)

    const [showModalDelete, setShowModalDelete] = useState(false)
    const _handleShowModalDelete = () => setShowModalDelete(true)
    const _handleCloseModalDelete = () => setShowModalDelete(false)

    const [listSA, setListSA] = useState([])

    const _dataAjukanSA = async () => {
        const res = await axios.get(`${urlApi}/semester-antara/your-sa/${user.user.id}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListSA(res.data.result)
    }

    useEffect(() => {
        if (user && user.user?.id) {
            _dataAjukanSA();
        }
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

            <ModalAjukanSA
                show={showModalAjukan}
                dataUser={user.user}
                handleClose={_handleCloseModalAjukan}
                onSuccess={_dataAjukanSA}
            />

            <ModalDelete
                show={showModalDelete}
                data={selectedData}
                handleClose={_handleCloseModalDelete}
                onSuccess={_dataAjukanSA}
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

                            <h4>Data Pendaftaran SA</h4>
                            <div>Data Semester Antara yang Anda ikuti</div><hr />

                            <div className="card">
                                <div className="card-body">

                                    <div className="row">
                                        <div className="col-md-3">
                                            <Button variant="primary" className="w-100" onClick={_handleShowModalAJukan}>Daftar SA Sekarang</Button>
                                        </div>
                                    </div><hr />

                                    <Table striped bordered hover responsive size="sm" className="mt-2">
                                        <thead>
                                            <tr align="center">
                                                <th>#</th>
                                                <th>Nama</th>
                                                <th>Dosen</th>
                                                <th>Matkul</th>
                                                <th>Semester</th>
                                                <th>Nilai Lama</th>
                                                <th>Status</th>
                                                <th>Opsi</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {listSA.length > 0 ? (
                                                listSA.map((data, index) => (
                                                    <tr key={index} align="center">
                                                        <td>{index + 1}</td>
                                                        <td>{data.namaMahasiswa}</td>
                                                        <td>{data.namaDosen}</td>
                                                        <td>{data.matkul}</td>
                                                        <td>{data.semester}</td>
                                                        <td>{data.nilaiLama}</td>
                                                        <td>{data.status === 'proses' ? <font color="blue">Menunggu Persetujuan...</font> : data.status === 'diterima' ? <font color="green">Diterima</font> : <font color="red">Ditolak</font>}</td>
                                                        <td>
                                                            {data.status !== 'diterima' && (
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
                                                            )}

                                                            {data.status === 'diterima' && (
                                                                <>
                                                                    <Link to={`/mahasiswa/pertemuan/${data.jadwalId}?matkul=${data.matkul}`} style={{textDecoration: 'none'}}>Pertemuan</Link>
                                                                </>
                                                            )}

                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="10" align="center">
                                                        Tidak ada data
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </Table>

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