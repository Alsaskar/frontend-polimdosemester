import { Col, Container, Row, Spinner } from "react-bootstrap"
import Header from "../../templates/dashboard/Header"
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { getUserData } from "../../redux/slices/authSlice";
import SidebarMahasiswa from "../../templates/dashboard/SidebarMahasiswa";
import axios from "axios";
import { urlApi } from "../../config";
import { formatTanggal } from "../../utils/utilHook";
import ModalUploadTugas from "./ModalUploadTugas";

const Layout = () => {
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.auth);
    const [semesterAntara, setSemesterAntara] = useState([])
    const [selectedIdSA, setSelectedIdSA] = useState("")

    const [showModalUploadTugas, setShowModalUploadTugas] = useState(false)
    const _handleShowModalUploadTugas = () => setShowModalUploadTugas(true)
    const _handleCloseModalUploadTugas = () => setShowModalUploadTugas(false)

    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const _dataSAProgress = async () => {
        const res = await axios.get(`${urlApi}/semester-antara/your-sa-progress/${user.user.id}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setSemesterAntara(res.data.result)
    }

    useEffect(() => {
        if (user && user.user?.id) {
            _dataSAProgress()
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

            <ModalUploadTugas
                show={showModalUploadTugas}
                idSA={selectedIdSA}
                handleClose={_handleCloseModalUploadTugas}
                onSuccess={_dataSAProgress}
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

                            <h2>Upload Tugas</h2>
                            <div>Silahkan upload tugas pada Mata Kuliah yang Anda ikuti dan masih dalam proses</div><hr />

                            {semesterAntara.length > 0 ?

                                <div className="row">
                                    {semesterAntara.map((data, index) => {
                                        return (
                                            <div className="col-md-6" key={index}>
                                                <div className="card">
                                                    <div className="card-body">
                                                        <h4>{data.matkul}</h4>

                                                        <div>Dosen: <b><i>{data.namaDosen} ({data.nip})</i></b></div>
                                                        <div>Tanggal Awal Perkuliahan: <b><i>{formatTanggal(data.tanggalAwalPerkuliahan)}</i></b></div>

                                                        <h5 className="mt-3">Nilai Lama: {data.nilaiLama}</h5><hr />

                                                        <div className="row">
                                                            <div className="col-md-6">
                                                                <button className="btn btn-primary w-100" onClick={() => {
                                                                    setSelectedIdSA(data.id)
                                                                    _handleShowModalUploadTugas()
                                                                }}>Upload Tugas</button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            <br /></div>
                                        )
                                    })}
                                </div>

                                :

                                <div>Belum ada Matkul yang Anda ikuti</div>

                            }

                        </div>
                    </Col>
                </Row>
            </Container>
        </>
    )
}

export default Layout;