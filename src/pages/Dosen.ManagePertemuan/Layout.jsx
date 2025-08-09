import { Col, Container, Row, Spinner, Card, Form } from "react-bootstrap"
import Header from "../../templates/dashboard/Header"
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { getUserData } from "../../redux/slices/authSlice";
import axios from "axios";
import { urlApi } from "../../config";
import SidebarDosen from "../../templates/dashboard/SidebarDosen";
import ModalBuatPertemuan from "./ModalBuatPertemuan";
import ModalListPertemuan from "./ModalListPertemuan";

const Layout = () => {
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.auth);

    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const [listMatkul, setListMatkul] = useState([])
    const [selectedData, setSelectedData] = useState([])

    const [showModalPertemuan, setShowModalPertemuan] = useState(false)
    const _handleShowModalPertemuan = () => setShowModalPertemuan(true)
    const _handleCloseModalPertemuan = () => setShowModalPertemuan(false)

    const [showModalListPertemuan, setShowModalListPertemuan] = useState(false)
    const _handleShowModalListPertemuan = () => setShowModalListPertemuan(true)
    const _handleCloseModalListPertemuan = () => setShowModalListPertemuan(false)

    const _fetchDataMatkul = async () => {
        const res = await axios.get(`${urlApi}/matkul/dosen/${user?.user.id}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListMatkul(res.data.result)
    }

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

            <ModalBuatPertemuan 
                show={showModalPertemuan}
                dataMatkul={selectedData}
                handleClose={_handleCloseModalPertemuan}
                onSuccess={_fetchDataMatkul}
            />

            <ModalListPertemuan 
                show={showModalListPertemuan}
                dataMatkul={selectedData}
                handleClose={_handleCloseModalListPertemuan}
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

                            <h4>Buat Pertemuan</h4>
                            <div>Silahkan buat pertemuan pada Mata Kuliah yang Anda ajar.</div><hr />

                            {listMatkul.length > 0 ?

                                <div className="row">
                                    {listMatkul.map((item, key) => {

                                        return (
                                            <div className="col-md-6" key={key}>
                                                <div className="card">
                                                    <div className="card-body">
                                                        <h4>{item.namaMatkul}</h4>

                                                        <h6>Prodi : {item.prodi}</h6>
                                                        <h6>Semester : {item.semester}</h6><hr />

                                                        <div className="row">
                                                            <div className="col-md-6 col-6">
                                                                <button className="btn btn-primary w-100" onClick={() => {
                                                                    setSelectedData(item)
                                                                    _handleShowModalPertemuan()
                                                                }}>Buat Pertemuan</button>
                                                            </div>
                                                            <div className="col-md-6 col-6">
                                                                <button className="btn btn-success w-100" onClick={() => {
                                                                    setSelectedData(item)
                                                                    _handleShowModalListPertemuan()
                                                                }}>Lihat Pertemuan</button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            <br /></div>
                                        )

                                    })}
                                </div>

                                :

                                <div className="alert alert-danger">
                                    Belum ada Mata Kuliah yang tersedia untuk Anda
                                </div>

                            }

                        </div>
                    </Col>
                </Row>
            </Container>
        </>
    )
}

export default Layout;