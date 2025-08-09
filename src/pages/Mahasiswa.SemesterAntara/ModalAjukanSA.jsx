import { Modal, Button, Spinner, Form } from "react-bootstrap";
import { useState, useEffect } from "react";
import axios from "axios";
import { urlApi } from "../../config";
import { Formik } from "formik";
import * as Yup from 'yup'
import ToastAlert from "../../components/ToastAlert";
import { getFormattedDateTime, getTodayDate } from "../../utils/utilHook";

const validationSchema = Yup.object().shape({
    namaMahasiswa: Yup.string().required("Tidak boleh kosong"),
    namaDosen: Yup.array().of(Yup.string()).min(1, "Pilih minimal 1 dosen"),
    matkul: Yup.string().required("Tidak boleh kosong"),
    semester: Yup.string().required("Tidak boleh kosong"),
    nilaiLama: Yup.string().required("Tidak boleh kosong"),
    buktiPembayaran: Yup.mixed().required("Bukti pembayaran harus diunggah").test("fileFormat", "Format file tidak valid", value => {
        return value && ["image/jpg", "image/jpeg", "image/png"].includes(value.type);
    }),
});

const ModalAjukanSA = ({ show, dataUser, handleClose = () => { }, onSuccess = () => { } }) => {
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [message, setMessage] = useState('')

    const [showToast, setShowToast] = useState(false);
    const [progress, setProgress] = useState(100);

    const [listMatkul, setListMatkul] = useState([])

    const [preview, setPreview] = useState(null);

    const [selectedSemester, setSelectedSemester] = useState(null)
    const [statusJadwal, setJadwal] = useState('belum_tersedia');

    // akan menampung dosen berdasarkan matkul
    const [listDosen, setListDosen] = useState([])

    const _searchMatkul = async () => {
        const res = await axios.get(`${urlApi}/matkul/search?prodi=${dataUser.prodi}&semester=${selectedSemester}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListMatkul(res.data.result)
    }

    const _getDataDosenByMatkul = async (matkulId) => {
        const res = await axios.get(`${urlApi}/matkul/get-dosen/${matkulId}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        return res.data?.result;
    }

    const _jadwal = async () => {
        const res = await axios.get(`${urlApi}/jadwal/get-data`)

        setJadwal(res.data.statusJadwal)
    }

    useEffect(() => {
        if (show) {
            _searchMatkul()
        }
    }, [selectedSemester])

    useEffect(() => {
        if (show) {
            _jadwal()
        }
    }, [show])

    const handleFileChange = (e, setFieldValue) => {
        const file = e.target.files[0];
        if (file) {
            setFieldValue('buktiPembayaran', file); // Set value Formik dengan file yang dipilih
            setPreview(URL.createObjectURL(file)); // Buat URL preview
        } else {
            setPreview(null);
        }
    };

    const _handleSubmit = async (values, { resetForm }) => {
        setTimeout(async () => {
            try {

                const formData = new FormData();

                formData.append('mahasiswaId', dataUser.id)
                formData.append('namaMahasiswa', values.namaMahasiswa)
                formData.append('nim', values.nim)
                formData.append('namaDosen', values.namaDosen)
                formData.append('matkul', values.matkul)
                formData.append('semester', values.semester)
                formData.append('prodi', dataUser.prodi)
                formData.append('nilaiLama', values.nilaiLama)
                formData.append('buktiPembayaran', values.buktiPembayaran)

                const res = await axios.post(`${urlApi}/semester-antara`, formData, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                })

                if (res.data.success) { // jika berhasil
                    setShowToast(true)
                    setProgress(100);
                    setLoading(false)
                    setMessage(res.data.message)
                    setSuccess(res.data.success)

                    setPreview(null)
                    resetForm()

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

                    handleClose() // close modal
                    onSuccess();  // Beri tahu komponen induk bahwa data baru
                }
            } catch (err) { // jika gagal
                setShowToast(true)
                setProgress(100);
                setLoading(false)
                setMessage(err.response.data.message)
                setSuccess(false)

                setPreview(null)
                resetForm()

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

        setLoading(true)
    }

    return (
        <>
            <ToastAlert
                title={success ? 'Success!' : 'Oppss...'}
                message={message}
                onClose={() => setShowToast(false)}
                show={showToast}
                bg={success ? 'success' : 'danger'}
                progress={progress}
            />

            <Modal show={show} onHide={handleClose} backdrop="static" size="lg">

                {/* Validasi status jadwal SA */}
                {statusJadwal === 'belum_tersedia' && (
                    <>
                        <Modal.Header closeButton>
                            <Modal.Title>Pendaftaran Semester Antara</Modal.Title>
                        </Modal.Header>
                        <Modal.Body>
                            <div className="alert alert-danger">
                                Jadwal Semester Antara belum tersedia
                            </div>
                        </Modal.Body>
                    </>
                )}

                {statusJadwal === 'ditutup' && (
                    <>
                        <Modal.Header closeButton>
                            <Modal.Title>Pendaftaran Semester Antara</Modal.Title>
                        </Modal.Header>
                        <Modal.Body>
                            <div className="alert alert-warning">
                                Maaf. Semester Antara <strong>belum dibuka</strong>
                            </div>
                        </Modal.Body>
                    </>
                )}

                {statusJadwal === 'dibuka' && (
                    <Formik
                        initialValues={{
                            namaMahasiswa: dataUser.fullname,
                            nim: dataUser.username,
                            namaDosen: '',
                            nip: '',
                            matkul: '',
                            semester: '',
                            prodi: '',
                            nilaiLama: '',
                            tanggalAwalPerkuliahan: '',
                            dariTanggal: getTodayDate(),
                            sampaiTanggal: '',
                            buktiPembayaran: null
                        }}
                        onSubmit={_handleSubmit}
                        validationSchema={validationSchema}
                        enableReinitialize={true}
                    >

                        {({ errors, touched, handleSubmit, handleChange, handleBlur, setFieldValue, values }) => (
                            <form action="" onSubmit={handleSubmit} encType="multipart/form-data">
                                <Modal.Header closeButton>
                                    <Modal.Title>Pendaftaran Semester Antara</Modal.Title>
                                </Modal.Header>
                                <Modal.Body>

                                    <div className="alert alert-success">
                                        Pendaftaran SA telah dibuka. Segera lengkapi data dibawah ini untuk mendaftar
                                    </div>

                                    <div className="row">
                                        <div className="col-md-6">
                                            <Form.Group className="mb-3">
                                                <Form.Label htmlFor="namaMahasiswa">Nama Anda</Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    placeholder="Nama Lengkap"
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    id="namaMahasiswa"
                                                    value={values.namaMahasiswa}
                                                    isInvalid={touched.namaMahasiswa && errors.namaMahasiswa ? true : false}
                                                    readOnly
                                                />
                                                <Form.Control.Feedback type="invalid">
                                                    {errors.namaMahasiswa}
                                                </Form.Control.Feedback>
                                            </Form.Group>
                                        </div>
                                        <div className="col-md-6">
                                            <Form.Group className="mb-3">
                                                <Form.Label htmlFor="nim">NIM</Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    placeholder="Masukkan NIM"
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    id="nim"
                                                    value={values.nim}
                                                    isInvalid={touched.nim && errors.nim ? true : false}
                                                    readOnly
                                                />
                                                <Form.Control.Feedback type="invalid">
                                                    {errors.nim}
                                                </Form.Control.Feedback>
                                            </Form.Group>
                                        </div>
                                    </div>

                                    <div className="row">
                                        <div className="col-md-6">
                                            <Form.Group className="mb-3">
                                                <Form.Label htmlFor="semester">Semester</Form.Label>
                                                <Form.Select
                                                    onChange={(e) => {
                                                        setFieldValue('semester', e.target.value)
                                                        setSelectedSemester(e.target.value)
                                                    }}
                                                    onBlur={handleBlur}
                                                    id="semester"
                                                    value={values.semester}
                                                    isInvalid={touched.semester && errors.semester ? true : false}
                                                >
                                                    <option value="">...</option>
                                                    <option value="1">1</option>
                                                    <option value="2">2</option>
                                                    <option value="3">3</option>
                                                    <option value="4">4</option>
                                                    <option value="5">5</option>
                                                    <option value="6">6</option>
                                                    <option value="7">7</option>
                                                    <option value="8">8</option>
                                                </Form.Select>
                                                <Form.Control.Feedback type="invalid">
                                                    {errors.semester}
                                                </Form.Control.Feedback>
                                            </Form.Group>
                                        </div>
                                        <div className="col-md-6">
                                            <Form.Group className="mb-3">
                                                <Form.Label htmlFor="matkul">Matkul</Form.Label>
                                                <Form.Select
                                                    onChange={async (e) => {
                                                        const selectedMatkul = e.target.value;
                                                        setFieldValue('matkul', selectedMatkul);

                                                        const dosenList = await _getDataDosenByMatkul(selectedMatkul);
                                                        setListDosen(dosenList)

                                                        // setFieldValue('namaDosen', []);

                                                        // // Cari data matkul yang sesuai dari listMatkul
                                                        // const found = listMatkul.find(mk => mk.namaMatkul === selectedMatkul);

                                                        // if (found) {
                                                        //     setFieldValue('namaDosen', found.namaDosenPengajar || '');
                                                        // } else {
                                                        //     setFieldValue('namaDosen', '');
                                                        // }
                                                    }}
                                                    onBlur={handleBlur}
                                                    id="matkul"
                                                    value={values.matkul}
                                                    isInvalid={touched.matkul && errors.matkul ? true : false}
                                                >
                                                    <option value="">...</option>

                                                    {listMatkul.length > 0 ?

                                                        listMatkul.map((item, index) => {

                                                            return (
                                                                <option value={item.namaMatkul} key={index}>{item.namaMatkul}</option>
                                                            )

                                                        })

                                                        :

                                                        <option value="">Belum ada Matkul</option>

                                                    }

                                                </Form.Select>
                                                <Form.Control.Feedback type="invalid">
                                                    {errors.semester}
                                                </Form.Control.Feedback>
                                            </Form.Group>
                                        </div>
                                    </div>

                                    <div className="row">
                                        <div className="col-md-6">
                                            <Form.Group className="mb-3">
                                                <Form.Label htmlFor="namaDosen">Dosen</Form.Label>
                                                <Form.Select
                                                    onChange={(e) => {
                                                        const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
                                                        setFieldValue('namaDosen', selectedOptions);
                                                    }}
                                                    onBlur={handleBlur}
                                                    id="namaDosen"
                                                    value={values.namaDosen}
                                                    isInvalid={touched.namaDosen && errors.namaDosen ? true : false}
                                                >
                                                    <option value="">Pilih Dosen Pengajar</option>
                                                    
                                                    {listDosen.map((data, index) => {
                                                        return <option value={data.dosen?.fullname} key={index}>{data.dosen?.fullname}</option>
                                                    })}

                                                </Form.Select>
                                                <Form.Control.Feedback type="invalid">
                                                    {errors.namaDosen}
                                                </Form.Control.Feedback>
                                            </Form.Group>
                                        </div>
                                        <div className="col-md-6">
                                            <Form.Group className="mb-3">
                                                <Form.Label htmlFor="nilaiLama">Nilai Lama</Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    placeholder="Masukkan Nilai Lama"
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    id="nilaiLama"
                                                    value={values.nilaiLama}
                                                    isInvalid={touched.nilaiLama && errors.nilaiLama ? true : false}
                                                />
                                                <Form.Control.Feedback type="invalid">
                                                    {errors.nilaiLama}
                                                </Form.Control.Feedback>
                                            </Form.Group>
                                        </div>
                                    </div>

                                    <Form.Group className="mb-3">
                                        <Form.Label htmlFor="buktiPembayaran">Bukti Pembayaran UKT <font color="red">*</font></Form.Label>
                                        <Form.Control
                                            type="file"
                                            id="buktiPembayaran"
                                            accept="image/*"
                                            onChange={(e) => handleFileChange(e, setFieldValue)}
                                            isInvalid={touched.buktiPembayaran && errors.buktiPembayaran ? true : false}
                                        />
                                        <Form.Control.Feedback type="invalid">
                                            {errors.buktiPembayaran}
                                        </Form.Control.Feedback>
                                    </Form.Group>

                                    <div id="preview-foto">

                                        {/* Tampilkan preview jika ada file yang dipilih */}
                                        {preview && (
                                            <>
                                                <h5>Foto Bukti Pembayaran UKT</h5>

                                                <div className="mb-3">
                                                    <img
                                                        src={preview}
                                                        alt="Preview"
                                                        style={{ height: '300px' }}
                                                    />
                                                </div>
                                            </>
                                        )}
                                    </div>

                                </Modal.Body>

                                <Modal.Footer>
                                    {loading ?
                                        <Button variant="primary" type="button" size="sm" disabled>
                                            <Spinner animation="border" size="sm" />
                                        </Button>
                                        : <Button variant="primary" type="submit" size="sm">Daftar</Button>}

                                    <Button variant="secondary" size="sm" onClick={handleClose}>Batal</Button>
                                </Modal.Footer>
                            </form>
                        )}

                    </Formik>
                )}

            </Modal>
        </>
    )
}

export default ModalAjukanSA;