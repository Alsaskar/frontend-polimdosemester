import { Modal, Button } from "react-bootstrap";
import { useEffect, useState } from "react";
import axios from "axios";
import { urlApi } from "../../config";
import { QRCodeCanvas } from "qrcode.react";

const ShowQrCode = ({ mahasiswaId, pertemuanId, onSuccess }) => {
    const [qrUrl, setQrUrl] = useState("");
    const [absenSukses, setAbsenSukses] = useState(false);

    const _generateQrCode = async () => {
        try {
            const res = await axios.get(
                `${urlApi}/absen/generate-qr/${mahasiswaId}/${pertemuanId}`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    },
                }
            );
            setQrUrl(res.data.url); // pastikan key ini sesuai dengan yang dikirim backend
        } catch (err) {
            console.error("Gagal ambil QR", err);
        }
    }

    // Fetch URL QR dari backend (berisi token JWT)
    useEffect(() => {
        const fetchData = async () => {
            await _generateQrCode();

            try {
                const res = await axios.get(
                    `${urlApi}/absen/check-absen?mahasiswaId=${mahasiswaId}&pertemuanId=${pertemuanId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem("token")}`,
                        },
                    }
                );

                if (res.data.status === "hadir") {
                    setAbsenSukses(true);
                    onSuccess && onSuccess();
                }
            } catch (err) {
                console.error("Gagal cek status absen saat load awal:", err);
            }
        }

        fetchData()
    }, [mahasiswaId, pertemuanId]);

    // Cek status absen saat tombol reload ditekan
    const handleCheckStatus = async () => {
        try {
            const res = await axios.get(
                `${urlApi}/absen/check-absen?mahasiswaId=${mahasiswaId}&pertemuanId=${pertemuanId}`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    },
                }
            );

            if (res.data.status === "hadir") {
                setAbsenSukses(true);
                onSuccess && onSuccess();
            } else {
                alert("❌ Belum absen. Coba lagi nanti.");
            }
        } catch (err) {
            alert("Gagal cek status absen.");
        }
    };

    if (absenSukses) {
        return (
            <div className="text-center mt-3">
                <h4 className="text-success">✅ Sudah Absen</h4>
                <p className="text-muted">Terima kasih, Anda telah melakukan absen.</p>
            </div>
        );
    }

    return (
        <div style={{ textAlign: "center" }}>
            {qrUrl ? (
                <>
                    <QRCodeCanvas value={qrUrl} size={200} />

                    <p className="mt-2">Tunjukkan QR ini ke dosen untuk di-scan</p>
                    <p className="text-muted">
                        Setelah mahasiswa scan QR, klik tombol di bawah untuk cek status absen.
                    </p>
                    <div className="d-flex flex-column gap-2 align-items-center">
                        <Button variant="primary" size="sm" onClick={handleCheckStatus}>
                            🔄 Reload Status Absen
                        </Button>
                        <Button variant="warning" size="sm" onClick={_generateQrCode}>
                            🔁 Generate Ulang QR Code
                        </Button>
                    </div>
                </>
            ) : (
                <p>Memuat QR...</p>
            )}
        </div>
    );
};

const ModalAbsen = ({ data, mahasiswaId, show, handleClose = () => { }, onSuccess = () => { } }) => {
    return (
        <>
            <Modal show={show} onHide={handleClose} backdrop="static">
                <Modal.Header closeButton>
                    <Modal.Title>Absen Pertemuan Ke {data?.pertemuan_ke}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <h6 align="center" className="mb-4">
                        Silahkan scan QR Code dibawah ini untuk melakukan Absen
                    </h6>

                    <ShowQrCode
                        mahasiswaId={mahasiswaId}
                        pertemuanId={data?.id}
                        onSuccess={onSuccess}
                    />
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" size="sm" onClick={handleClose}>
                        Keluar
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default ModalAbsen;