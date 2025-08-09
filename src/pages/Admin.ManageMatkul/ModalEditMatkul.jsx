import { Modal, Button, Spinner, Form } from "react-bootstrap";
import { useState, useEffect } from "react";
import axios from "axios";
import { urlApi } from "../../config";
import { Formik } from "formik";
import * as Yup from 'yup'
import ToastAlert from "../../components/ToastAlert";

const validationSchema = Yup.object().shape({
    namaMatkul: Yup.string().required("Tidak boleh kosong"),
    dosenPengajar: Yup.string().required("Tidak boleh kosong"),
    nipDosenPengajar: Yup.string().required("Tidak boleh kosong"),
    prodi: Yup.string().required("Tidak boleh kosong"),
    semester: Yup.string().required("Tidak boleh kosong"),
});

const ModalEditMatkul = ({ data, show, handleClose = () => { }, onSuccess = () => { } }) => {
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [message, setMessage] = useState('')

    const [showToast, setShowToast] = useState(false);
    const [progress, setProgress] = useState(100);

    const [listDosen, setListDosen] = useState([])

    const _listDosen = async () => {
        const res = await axios.get(`${urlApi}/user/list-all-dosen`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListDosen(res.data.result)
    }

    useEffect(() => {
        _listDosen()
    }, [])

    const _handleSubmit = async (values) => {
        setTimeout(async () => {
            try {
                const res = await axios.put(`${urlApi}/matkul/${data.id}`, {
                    namaMatkul: values.namaMatkul,
                    dosenPengajar: values.dosenPengajar, // id user
                    nipDosenPengajar: values.nipDosenPengajar,
                    prodi: values.prodi,
                    semester: values.semester,
                }, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                })

                if (res.data.success) { // jika berhasil
                    setShowToast(true)
                    setProgress(100);
                    setLoading(false)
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

                    handleClose() // close modal
                    onSuccess();  // Beri tahu komponen induk bahwa data baru
                }
            } catch (err) { // jika gagal
                setShowToast(true)
                setProgress(100);
                setLoading(false)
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

            <Modal show={show} onHide={handleClose} backdrop="static">

                <Formik
                    initialValues={{
                        namaMatkul: data.namaMatkul,
                        dosenPengajar: data.dosenPengajar,
                        nipDosenPengajar: data.nipDosenPengajar,
                        prodi: data.prodi,
                        semester: data.semester,
                    }}
                    onSubmit={_handleSubmit}
                    validationSchema={validationSchema}
                    enableReinitialize={true}
                >

                    {({ errors, touched, handleSubmit, handleChange, handleBlur, setFieldValue, values }) => (
                        <form action="" onSubmit={handleSubmit}>
                            <Modal.Header closeButton>
                                <Modal.Title>Edit Matkul</Modal.Title>
                            </Modal.Header>
                            <Modal.Body>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="namaMatkul">Mata Kuliah</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Masukkan Mata Kuliah"
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        id="namaMatkul"
                                        value={values.namaMatkul}
                                        isInvalid={touched.namaMatkul && errors.namaMatkul ? true : false}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.namaMatkul}
                                    </Form.Control.Feedback>
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="dosenPengajar">Dosen Pengajar</Form.Label>
                                    <Form.Select
                                        onChange={(e) => {
                                            const selectedId = e.target.value;
                                            setFieldValue('dosenPengajar', selectedId);

                                            // Cari data dosen dari list
                                            const selectedDosen = listDosen.find(dosen => dosen.id.toString() === selectedId);

                                            // Set nilai NIP jika dosen ditemukan
                                            if (selectedDosen) {
                                                setFieldValue('nipDosenPengajar', selectedDosen.username || '');
                                            } else {
                                                setFieldValue('nipDosenPengajar', '');
                                            }
                                        }}
                                        onBlur={handleBlur}
                                        id="dosenPengajar"
                                        value={values.dosenPengajar}
                                        isInvalid={touched.dosenPengajar && errors.dosenPengajar ? true : false}
                                    >
                                        <option value="">...</option>

                                        {listDosen.map((data, index) => {
                                            return <option key={index} value={`${data.id}`}>{data.fullname}</option>
                                        })}
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">
                                        {errors.dosenPengajar}
                                    </Form.Control.Feedback>
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="nipDosenPengajar">NIP Dosen Pengajar</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Masukkan NIP"
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        id="nipDosenPengajar"
                                        value={values.nipDosenPengajar}
                                        isInvalid={touched.nipDosenPengajar && errors.nipDosenPengajar ? true : false}
                                        readOnly
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.nipDosenPengajar}
                                    </Form.Control.Feedback>
                                </Form.Group>

                                <div className="row">
                                    <div className="col-md-6">
                                        <Form.Group className="mb-3">
                                            <Form.Label htmlFor="prodi">Program Studi</Form.Label>
                                            <Form.Select
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                id="prodi"
                                                value={values.prodi}
                                                isInvalid={touched.prodi && errors.prodi ? true : false}
                                            >
                                                <option value="">...</option>
                                                <option value="D3 Teknik Listrik">D3 Teknik Listrik</option>
                                                <option value="D4 Teknik Listrik">D4 Teknik Listrik</option>
                                                <option value="D4 Teknik Informatika">D4 Teknik Informatika</option>
                                                <option value="D3 Teknik Komputer">D3 Teknik Komputer</option>
                                            </Form.Select>
                                            <Form.Control.Feedback type="invalid">
                                                {errors.prodi}
                                            </Form.Control.Feedback>
                                        </Form.Group>
                                    </div>
                                    <div className="col-md-6">
                                        <Form.Group className="mb-3">
                                            <Form.Label htmlFor="semester">Semester</Form.Label>
                                            <Form.Select
                                                onChange={handleChange}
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
                                </div>

                            </Modal.Body>

                            <Modal.Footer>
                                {loading ?
                                    <Button variant="primary" type="button" size="sm" disabled>
                                        <Spinner animation="border" size="sm" />
                                    </Button>
                                    : <Button variant="primary" type="submit" size="sm">Simpan</Button>}

                                <Button variant="secondary" size="sm" onClick={handleClose}>Batal</Button>
                            </Modal.Footer>
                        </form>
                    )}

                </Formik>
            </Modal>
        </>
    )
}

export default ModalEditMatkul;