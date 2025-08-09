import { Col, Container, Row, Spinner, Card, Form, Table, Button } from "react-bootstrap"
import Header from "../../templates/dashboard/Header"
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { getUserData } from "../../redux/slices/authSlice";
import axios from "axios";
import { urlApi } from "../../config";
import { Link, useParams } from "react-router-dom";
import SidebarDosen from "../../templates/dashboard/SidebarDosen";
import { formatTanggal } from "../../utils/utilHook";
import ModalAddMateri from "./ModalAddMateri";
import { FaEdit, FaTrash } from "react-icons/fa";
import ModalDelete from "./ModalDelete";
import ModalEdit from "./ModalEdit";

const Layout = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.auth);

    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const [listMateri, setListMateri] = useState([])
    const [dataSA, setDataSA] = useState([])

    const [selectedData, setSelectedData] = useState([])

    const [showModalMateri, setShowModalMateri] = useState(false)
    const _handleShowModalMateri = () => setShowModalMateri(true)
    const _handleCloseModalMateri = () => setShowModalMateri(false)

    const [showModalDelete, setShowModalDelete] = useState(false)
    const _handleShowModalDelete = () => setShowModalDelete(true)
    const _handleCloseModalDelete = () => setShowModalDelete(false)

    const [showModalEdit, setShowModalEdit] = useState(false)
    const _handleShowModalEdit = () => setShowModalEdit(true)
    const _handleCloseModalEdit = () => setShowModalEdit(false)

    const _getDataSAById = async () => {
        const res = await axios.get(`${urlApi}/semester-antara/detail-sa/${id}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setDataSA(res.data.result)
    }

    const _listMateriRemedial = async () => {
        const res = await axios.get(`${urlApi}/materi/${id}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListMateri(res.data.result)
    }

    useEffect(() => {
        _getDataSAById()
    }, [id])

    useEffect(() => {
        _listMateriRemedial()
    }, [id])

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

            <ModalAddMateri
                show={showModalMateri}
                idSa={id}
                mahasiswaId={dataSA.mahasiswaId}
                handleClose={_handleCloseModalMateri}
                onSuccess={_listMateriRemedial}
            />

            <ModalDelete
                show={showModalDelete}
                data={selectedData}
                handleClose={_handleCloseModalDelete}
                onSuccess={_listMateriRemedial}
            />

            <ModalEdit
                show={showModalEdit}
                data={selectedData}
                handleClose={_handleCloseModalEdit}
                onSuccess={_listMateriRemedial}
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

                            <h4>Data Detail Semester Antara</h4>
                            <div>Data Materi Untuk Remedial.</div><hr />

                            <div className="row">
                                <div className="col-md-7 col-12">
                                    <table width="100%">
                                        <tbody>
                                            <tr>
                                                <td>Nama Mahasiswa</td>
                                                <td>:</td>
                                                <td>{dataSA.namaMahasiswa}</td>
                                            </tr>
                                            <tr>
                                                <td>NIM</td>
                                                <td>:</td>
                                                <td>{dataSA.nim}</td>
                                            </tr>
                                            <tr>
                                                <td>Matkul (Mata Kuliah)</td>
                                                <td>:</td>
                                                <td>{dataSA.matkul}</td>
                                            </tr>
                                            <tr>
                                                <td>Semester / Program Studi</td>
                                                <td>:</td>
                                                <td>{dataSA.semester} / {dataSA.prodi}</td>
                                            </tr>
                                            <tr>
                                                <td>Nilai Lama</td>
                                                <td>:</td>
                                                <td>{dataSA.nilaiLama}</td>
                                            </tr>
                                            <tr>
                                                <td>Tanggal Awal Perkuliahan</td>
                                                <td>:</td>
                                                <td>{formatTanggal(dataSA.tanggalAwalPerkuliahan || '0000-00-00')}</td>
                                            </tr>
                                            <tr>
                                                <td>Waktu Perbaikan</td>
                                                <td>:</td>
                                                <td>{formatTanggal(dataSA.dariTanggal || '0000-00-00')} <b><i>sampai</i></b> {formatTanggal(dataSA.sampaiTanggal || '0000-00-00')}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="mt-4">
                                <h4>Data Materi</h4>

                                <div className="row mb-3">
                                    <div className="col-md-4">
                                        <Button variant="primary" size="sm" onClick={_handleShowModalMateri}>Tambah Materi</Button>
                                    </div>
                                </div>
                                <Table striped bordered hover responsive size="sm" className="mt-1">
                                    <thead>
                                        <tr align="center">
                                            <th>#</th>
                                            <th>Materi Remedial</th>
                                            <th>Tanggal</th>
                                            <th>Opsi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {listMateri.length > 0 ? (
                                            listMateri.map((data, index) => (
                                                <tr key={index} align="center">
                                                    <td>{index + 1}</td>
                                                    <td>{data.materi}</td>
                                                    <td>{formatTanggal(data.tanggal)}</td>
                                                    <td>
                                                        <Button
                                                            variant="primary"
                                                            size="sm"
                                                            onClick={() => {
                                                                setSelectedData(data)
                                                                _handleShowModalEdit()
                                                            }}
                                                            title="Edit Materi"
                                                        >
                                                            <FaEdit />
                                                        </Button>{" "}

                                                        {data.uploadTugas === '' && (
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
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4" align="center">
                                                    Belum ada Materi. Silahkan Tambahkan
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </Table>
                            </div>

                        </div>
                    </Col>
                </Row>
            </Container>
        </>
    )
}

export default Layout;