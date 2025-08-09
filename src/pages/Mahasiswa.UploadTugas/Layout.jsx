import { Button, Col, Container, Form, Row, Spinner, Table } from "react-bootstrap"
import Header from "../../templates/dashboard/Header"
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { getUserData } from "../../redux/slices/authSlice";
import axios from "axios";
import { urlApi } from "../../config";
import SidebarMahasiswa from "../../templates/dashboard/SidebarMahasiswa";
import { FaUpload } from "react-icons/fa";
import ModalUpload from "./ModalUpload";

const Layout = () => {
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.auth);

    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const [listTopik, setListTopik] = useState([])
    const [listMatkul, setListMatkul] = useState([])

    const [selectedMatkul, setSelectedMatkul] = useState("")
    const [jadwalId, setJadwalId] = useState("")

    const [showModalUpload, setShowModalUpload] = useState(false)
    const [selectedData, setSelectedData] = useState([])
    const _handleShowModalUpload = () => setShowModalUpload(true)
    const _handleCloseModalUpload = () => setShowModalUpload(false)

    useEffect(() => {
        const _jadwal = async () => {
            const res = await axios.get(`${urlApi}/jadwal/get-data`)

            setJadwalId(res.data.jadwal.id)
        }

        _jadwal()
    }, [])

    const _fetchDataTopik = async () => {
        const res = await axios.get(`${urlApi}/pertemuan/list-topik?matkul=${selectedMatkul}&jadwalId=${jadwalId}&userId=${user?.user.id}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListTopik(res.data.result)
    }

    const _fetchDataMatkul = async () => {
        const res = await axios.get(`${urlApi}/semester-antara/list-matkul/${user?.user.id}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListMatkul(res.data.result)
    }

    useEffect(() => {
        if (selectedMatkul) {
            _fetchDataTopik()
        }
    }, [selectedMatkul, user])

    useEffect(() => {
        _fetchDataMatkul()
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

            <ModalUpload 
                show={showModalUpload}
                data={selectedData}
                jadwalId={jadwalId}
                handleClose={_handleCloseModalUpload}
                onSuccess={_fetchDataTopik}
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

                            <h4>Upload Tugas</h4>
                            <div>Silahkan upload tugas pada setiap topik di masing-masing pertemuan</div><hr />

                            <div className="row">
                                <div className="col-md-4">
                                    <Form.Group className="mb-3">
                                        <Form.Label htmlFor="semester">Pilih Matkul Yang Diikuti</Form.Label>
                                        <Form.Select
                                            onChange={(e) => {
                                                setSelectedMatkul(e.target.value)
                                            }}
                                            id="semester"
                                        >
                                            <option value="">...</option>

                                            {listMatkul.map((item, key) => {
                                                return <option value={item.matkul} key={key}>{item.matkul}</option>
                                            })}
                                        </Form.Select>
                                    </Form.Group>
                                </div>
                            </div>

                            <Table striped bordered hover responsive size="sm" className="mt-1">
                                <thead>
                                    <tr align="center">
                                        <th>Pertemuan Ke</th>
                                        <th>Topik</th>
                                        <th>File Tugas</th>
                                        <th>Opsi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {listTopik.length > 0 ? (
                                        listTopik.map((data, index) => (
                                            <tr key={index} align="center">
                                                <td>{data?.pertemuan.pertemuan_ke}</td>
                                                <td>{data?.topik_pribadi}</td>
                                                <td>{data?.statusUpload === 'sudah' ? <font color="green">Sudah diupload</font> : <font color="red">Belum diupload</font>}</td>
                                                <td>
                                                    <Button variant="primary" size="sm" title="Upload Tugas" onClick={() => {
                                                        setSelectedData(data)
                                                        _handleShowModalUpload()
                                                    }}>
                                                        <FaUpload />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="10" align="center">
                                                Belum ada topik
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