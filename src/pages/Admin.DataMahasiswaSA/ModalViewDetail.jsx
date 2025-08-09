import { Modal, Button, Spinner } from "react-bootstrap";
import { urlStatic } from "../../config";
import { formatTanggal } from "../../utils/utilHook";

const ModalViewDetail = ({ data, show, handleClose = () => { } }) => {
    return (
        <>
            <Modal show={show} onHide={handleClose} backdrop="static">

                <Modal.Header closeButton>
                    <Modal.Title>Detail Data</Modal.Title>
                </Modal.Header>
                <Modal.Body>

                    <h5>Data Mahasiswa SA</h5>

                    <table width="100%">
                        <tbody>
                            <tr>
                                <td>Mahasiswa</td>
                                <td>:</td>
                                <td>{data.namaMahasiswa}</td>
                            </tr>
                            <tr>
                                <td>NIM</td>
                                <td>:</td>
                                <td>{data.nim}</td>
                            </tr>
                            <tr>
                                <td>Dosen</td>
                                <td>:</td>
                                <td>{data.namaDosen}</td>
                            </tr>
                            <tr>
                                <td>NIP</td>
                                <td>:</td>
                                <td>{data.nip}</td>
                            </tr>
                            <tr>
                                <td>Matkul</td>
                                <td>:</td>
                                <td>{data.matkul}</td>
                            </tr>
                            <tr>
                                <td>Semester</td>
                                <td>:</td>
                                <td>{data.semester}</td>
                            </tr>
                            <tr>
                                <td>Prodi</td>
                                <td>:</td>
                                <td>{data.prodi}</td>
                            </tr>
                            <tr>
                                <td>Nilai Lama</td>
                                <td>:</td>
                                <td>{data.nilaiLama}</td>
                            </tr>
                            <tr>
                                <td>Waktu Perbaikan</td>
                                <td>:</td>
                                <td>{formatTanggal(data.dariTanggal || '0000-00-00')} <b><i>sampai</i></b> {formatTanggal(data.sampaiTanggal || '0000-00-00')}</td>
                            </tr>
                        </tbody>
                    </table>

                    <div id="preview-bukti" className="mt-3">
                        <h6>Bukti Pembayaran UKT</h6>
                        <a href={`${urlStatic}/img-bukti-pembayaran/${data.buktiPembayaran}`} target="_blank">
                            <img
                                src={`${urlStatic}/img-bukti-pembayaran/${data.buktiPembayaran}`}
                                alt="Bukti Pembayaran UKT"
                                style={{ height: '300px' }}
                            />
                        </a>
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" size="sm" onClick={handleClose}>Keluar</Button>
                </Modal.Footer>

            </Modal>
        </>
    )
}

export default ModalViewDetail;