import { Col, Container, Row, Spinner, Card, Form, Table } from "react-bootstrap"
import Header from "../../templates/dashboard/Header"
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { getUserData } from "../../redux/slices/authSlice";
import axios from "axios";
import { urlApi } from "../../config";
import SidebarDosen from "../../templates/dashboard/SidebarDosen";
import { Link, useSearchParams } from "react-router-dom";
import { formatTanggal } from "../../../../backend/src/config/utils";
import ToastAlert from "../../components/ToastAlert";
import { konversiAngka, showTanggal } from "../../utils/utilHook";
import ModalLihatTugas from "./ModalLihatTugas";

const Layout = () => {
    const dispatch = useDispatch();
    const [searchParams] = useSearchParams();
    const mahasiswaId = searchParams.get("mahasiswaId");
    const jadwalId = searchParams.get("jadwalId");
    const matkul = searchParams.get("matkul");
    const { user, loading } = useSelector((state) => state.auth);

    const [listPertemuan, setListPertemuan] = useState([])
    const [namaMahasiswa, setNamaMahasiswa] = useState("")
    const [nilaiLama, setNilaiLama] = useState("")

    const [cekNilaiBaru, setCekNilaiBaru] = useState(0)

    // Ubah nilai lama jadi nilai baru
    const [nilaiBaru, setNilaiBaru] = useState("")

    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const [message, setMessage] = useState("")
    const [success, setSuccess] = useState(false)
    const [loadingBtn, setLoadingBtn] = useState(false)

    const [showToast, setShowToast] = useState(false);
    const [progress, setProgress] = useState(100);

    const [getNilai, setGetNilai] = useState([])

    const [showModalTugas, setShowModalTugas] = useState(false)
    const [selectedPertemuanMahasiswaId, setSelectedPertemuanMahasiswaId] = useState([])

    const _handleShowModal = () => setShowModalTugas(true)
    const _handleCloseModal = () => setShowModalTugas(false)

    const submitNilaiBaru = async (e) => {
        e.preventDefault()

        const nilaiValid = ['A+', 'A', 'B+', 'B', 'C', 'D', 'E'];

        if (!nilaiValid.includes(nilaiBaru.trim().toUpperCase())) {
            setShowToast(true);
            setProgress(100);
            setLoadingBtn(false);
            setMessage("Nilai harus berupa: A+, A, B+, B, C, D, atau E");
            setSuccess(false);

            let interval = setInterval(() => {
                setProgress((prev) => {
                    if (prev <= 0) {
                        clearInterval(interval);
                        setTimeout(() => setShowToast(false), 500);
                        return 0;
                    }
                    return prev - 2;
                });
            }, 100);
            return;
        }

        setTimeout(async () => {
            try {
                const res = await axios.post(`${urlApi}/nilai-mahasiswa`, {
                    matkul: matkul,
                    jadwalId: jadwalId,
                    mahasiswaId: mahasiswaId,
                    dosenId: user?.user.id, // dosen id
                    nilaiBaru: nilaiBaru,
                }, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                })

                if (res.data.success) { // jika berhasil
                    setShowToast(true)
                    setProgress(100);
                    setLoadingBtn(false)
                    setMessage(res.data.message)
                    setSuccess(res.data.success)

                    let interval = setInterval(() => {
                        setProgress((prev) => {
                            if (prev <= 0) {
                                clearInterval(interval);
                                setTimeout(() => setShowToast(false), 500);

                                return 0;
                            }

                            return prev - 2;
                        });
                    }, 100);
                }
            } catch (err) { // jika gagal
                setShowToast(true)
                setProgress(100);
                setLoadingBtn(false)
                setMessage(err.response.data.message)
                setSuccess(false)

                let interval = setInterval(() => {
                    setProgress((prev) => {
                        if (prev <= 0) {
                            clearInterval(interval);
                            setTimeout(() => setShowToast(false), 500);

                            return 0;
                        }

                        return prev - 2;
                    });
                }, 100);
            }
        }, 1000)

        setLoadingBtn(true)
    }

    const _fetchData = async () => {
        const res = await axios.get(`${urlApi}/pertemuan/get-mahasiswa?mahasiswaId=${mahasiswaId}&jadwalId=${jadwalId}&matkul=${matkul}&dosenId=${user?.user.id}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListPertemuan(res.data.result)
        setNamaMahasiswa(res.data.mahasiswa)
        setNilaiLama(res.data.nilaiLama)
        setCekNilaiBaru(res.data.cekNilaiBaru)
    }

    const _getDataNilai = async () => {
        const res = await axios.get(`${urlApi}/nilai-mahasiswa/${jadwalId}?mahasiswaId=${mahasiswaId}&matkul=${matkul}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setGetNilai(res.data.result)
    }

    useEffect(() => {
        _getDataNilai()
    }, [])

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

            <ToastAlert
                title={success ? 'Success!' : 'Oppss...'}
                message={message}
                onClose={() => setShowToast(false)}
                show={showToast}
                bg={success ? 'success' : 'danger'}
                progress={progress}
            />

            <ModalLihatTugas
                pertemuanMahasiswaId={selectedPertemuanMahasiswaId}
                mahasiswaId={mahasiswaId}
                show={showModalTugas}
                jadwalId={jadwalId}
                handleClose={_handleCloseModal}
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

                            <h4>Ubah Nilai Mahasiswa</h4>
                            <div>Silahkan ubah nilainya <b>{namaMahasiswa}</b> pada Mata Kuliah <b>{matkul}</b></div><hr />

                            <h5>Nilai Lama: {nilaiLama}</h5>

                            <Table striped bordered hover responsive size="sm" className="mt-2">
                                <thead>
                                    <tr align="center">
                                        <th>Pertemuan Ke</th>
                                        <th>Tanggal Pertemuan</th>
                                        <th>Topik</th>
                                        <th>Status Absen</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {listPertemuan.length > 0 ? (
                                        listPertemuan.map((data, index) => (
                                            <tr key={index} align="center">
                                                <td>{data.pertemuan_ke}</td>
                                                <td>{formatTanggal(data.tanggal_pertemuan || '0000-00-00')}</td>
                                                <td>
                                                    {data.pertemuan_mahasiswa?.[0]?.topik_pribadi || '-'} {" "}

                                                    {data.pertemuan_mahasiswa?.[0]?.topik_pribadi && (
                                                        <>
                                                            - <Link
                                                                to={`?mahasiswaId=${mahasiswaId}&jadwalId=${jadwalId}&matkul=${matkul}`}
                                                                style={{ textDecoration: 'none' }}
                                                                onClick={() => {
                                                                    setSelectedPertemuanMahasiswaId(data.pertemuan_mahasiswa?.[0].id)
                                                                    _handleShowModal()
                                                                }}
                                                            >Lihat Tugas</Link>
                                                        </>
                                                    )}
                                                </td>
                                                <td>{data.pertemuan_mahasiswa?.[0]?.topik_pribadi ? <font color="green">Hadir</font> : <font color="red">Belum Hadir</font>}</td>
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
                            </Table><hr />

                            {cekNilaiBaru > 0 ?

                                <div className="alert alert-success">
                                    Anda telah memberikan nilai pada <b>{namaMahasiswa}</b> untuk Mata Kuliah ini <hr />

                                    <h6>Nilai Yang Diubah: </h6>
                                    <div>Angka : <b><i>{konversiAngka(getNilai.nilaiBaru)}</i></b></div>
                                    <div>Huruf : <b><i>{getNilai.nilaiBaru}</i></b></div>
                                    <h6 className="mt-3">Tanggal Perubahan Nilai: <b><i>{showTanggal(getNilai.tglUbahNilai)}</i></b></h6>
                                </div>

                                : // jika belum ditambahkan

                                <>
                                    <div className="alert alert-primary">
                                        Sebelum ubah nilai mahasiswa, pastikan jika mahasiswa tersebut sudah mengikuti semua pertemuannya
                                    </div>

                                    <form action="" onSubmit={submitNilaiBaru}>
                                        <div className="row">
                                            <div className="col-md-3 col-6">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    id="nilaiBaru"
                                                    name="nilaiBaru"
                                                    placeholder="Masukkan Nilai Baru"
                                                    onChange={(e) => {
                                                        setNilaiBaru(e.target.value)
                                                    }}
                                                    required
                                                />
                                            </div>
                                            <div className="col-md-2 col-6">
                                                {loadingBtn ?
                                                    <button className="btn btn-success w-100" disabled>
                                                        <Spinner size="sm" />
                                                    </button>
                                                    :
                                                    <button className="btn btn-success w-100" type="submit">Ubah Nilai</button>
                                                }
                                            </div>
                                        </div>
                                    </form>
                                </>

                            }

                        </div>
                    </Col>
                </Row>
            </Container>
        </>
    )
}

export default Layout;