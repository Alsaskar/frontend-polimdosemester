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

    useEffect(() => {
        const checkKehadiran = async () => {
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
                    setAbsenSukses(false)
                }
            } catch (err) {
                console.log(err)
            }
        }

        checkKehadiran()
    }, [])

    if (absenSukses) {
        return (
            <div className="text-center mt-3">
                <h4 className="text-success">✅ Sudah Absen</h4>
                <p className="text-muted">Anda sudah melakukan absen.</p>
            </div>
        );
    }

    return (
        <div style={{ textAlign: "center" }}>
            <h5>Anda belum melakukan absen</h5>
            <div>Silahkan bertemu dengan dosen untuk melakukan absen</div>
        </div>
    );
};

const ModalAbsen = ({ data, dataUser, show, handleClose = () => { }, onSuccess = () => { } }) => {
    return (
        <>
            <Modal show={show} onHide={handleClose} backdrop="static">
                <Modal.Header closeButton>
                    <Modal.Title>Absen Pertemuan Ke {data?.pertemuan_ke}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <ShowQrCode
                        mahasiswaId={dataUser.id}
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