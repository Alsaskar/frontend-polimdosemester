import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import { Spinner, Alert, Form, Button, Container, Card } from 'react-bootstrap';
import axios from 'axios';
import { urlApi } from '../../config';
import ToastAlert from '../../components/ToastAlert';

const Layout = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [data, setData] = useState({ mahasiswaId: null, pertemuanId: null });
    const [topik, setTopik] = useState('');
    const navigate = useNavigate();
    const location = useLocation();

    const [successTopik, setSuccessTopik] = useState(false)
    const [loadingTopik, setLoadingTopik] = useState(false)
    const [messageTopik, setMessageTopik] = useState("")
    const [showToast, setShowToast] = useState(false);
    const [progress, setProgress] = useState(100);

    const token = new URLSearchParams(location.search).get('token');

    const verifyAndAbsen = async () => {
        try {
            const res = await axios.get(`${urlApi}/absen/absensi?token=${token}`);
            setSuccess(true);
            setData({
                mahasiswaId: res.data.mahasiswaId,
                pertemuanId: res.data.pertemuanId
            });
        } catch (err) {
            if (err.response?.status === 401 && err.response?.data?.message === 'Absensi sudah expired') {
                setError("⏰ QR Code sudah kedaluwarsa. Silakan minta mahasiswa generate ulang.");
            } else if (err.response?.status === 401 && err.response?.data?.message === 'Sudah absen sebelumnya') {
                setError("❗ Mahasiswa ini sudah absen sebelumnya.");
            } else {
                setError(err.response?.data?.message || "QR Code tidak valid.");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            verifyAndAbsen();
        } else {
            setError('Token tidak ditemukan di URL.');
            setLoading(false);
        }
    }, [token]);

    const handleSubmitTopik = async (e) => {
        e.preventDefault();

        setTimeout(async () => {
            try {
                const res = await axios.post(`${urlApi}/absen/topik`, {
                    mahasiswaId: data.mahasiswaId,
                    pertemuanId: data.pertemuanId,
                    topik_pribadi: topik
                });

                setSuccessTopik(res.data.success)
                setMessageTopik(res.data.message)
                setLoadingTopik(false)
            } catch (err) {
                setLoadingTopik(false)
                console.log(err)
            }
        }, 1000)

        setLoadingTopik(true)
    };

    return (
        <Container className="d-flex justify-content-center align-items-center min-vh-100">
            <Card className="p-4 shadow" style={{ maxWidth: '500px', width: '100%' }}>
                {loading ? (
                    <div className="text-center">
                        <Spinner animation="border" variant="primary" />
                        <div className="mt-3">Sedang memproses absensi...</div>
                    </div>
                ) : error ? (
                    <Alert variant="danger" className="text-center">
                        <h5 className="mb-0">❌ Gagal!</h5>
                        <div className="mt-2">{error}</div>
                    </Alert>
                ) : success ? (
                    <>
                        <Alert variant="success" className="text-center">
                            <h5 className="mb-0">✅ Absensi berhasil!</h5>
                            <p className="mt-2">Silakan masukkan topik yang dibahas oleh mahasiswa ini:</p>
                        </Alert>

                        {successTopik && (
                            <Alert variant='success'>
                                {messageTopik}
                            </Alert>
                        )}

                        {successTopik === false && (
                            <Form onSubmit={handleSubmitTopik}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Topik Pembahasan</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Contoh: Algoritma Pencarian"
                                        value={topik}
                                        onChange={(e) => setTopik(e.target.value)}
                                        required
                                    />
                                </Form.Group>

                                {loadingTopik ?
                                    <Button type="submit" variant="primary" className="w-100" disabled>
                                        <Spinner size='sm' />
                                    </Button>
                                    :
                                    <Button type="submit" variant="primary" className="w-100">
                                        Simpan Topik
                                    </Button>
                                }

                            </Form>
                        )}
                    </>
                ) : null}
            </Card>
        </Container>
    );
};

export default Layout;