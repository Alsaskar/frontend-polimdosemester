import { Col, Container, Row, Spinner, Card, Form, Table, Button } from "react-bootstrap"
import Header from "../../templates/dashboard/Header"
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { getUserData } from "../../redux/slices/authSlice";
import axios from "axios";
import { urlApi } from "../../config";
import DynamicPagination from "../../components/DynamicPagination";
import { formatTanggal, konversiAngka, showTanggal } from "../../utils/utilHook";
import { FaDownload } from "react-icons/fa";
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import SidebarMahasiswa from "../../templates/dashboard/SidebarMahasiswa";

const Layout = () => {
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.auth);

    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const [search, setSearch] = useState("")
    const [listMahasiswa, setListMahasiswa] = useState([])
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [page, setPage] = useState(1);

    // jumlah item per page
    const itemsPerPage = 10;

    const handlePageChange = (pageNumber) => {
        setPage(pageNumber);
    };

    useEffect(() => {
        if (!user && !loading) {
            dispatch(getUserData())
        }
    }, [dispatch, user, loading])

    const _listDataMahasiswa = async () => {
        const res = await axios.get(`${urlApi}/nilai-mahasiswa?search=${search}&page=${page}&mahasiswaId=${user?.user.id}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        setListMahasiswa(res.data.result)
        setCurrentPage(res.data.currentPage)
        setTotalPages(res.data.totalPages)
    }

    useEffect(() => {
        _listDataMahasiswa()
    }, [search, page, user])

    const _downloadPdf = async (data) => {
        const doc = new jsPDF('portrait');

        // ambil data dari database
        const res = await axios.get(`${urlApi}/nilai-mahasiswa/generate-pdf/${data.dosenId}?mahasiswaId=${data.mahasiswaId}&jadwalId=${data.jadwalId}&matkulId=${data.matkulId}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })

        // data dari database
        const dataSa = res.data.dataSa;
        const dataJadwal = res.data.dataJadwal;
        const dataPertemuan = res.data.dataPertemuan;
        const dataKaprodi = res.data.kaprodi;
        const dataNilaiBaru = res.data.dataNilaiBaru;

        doc.setFontSize(25);
        doc.setFont('Helvetica', 'bold');
        doc.text("POLITEKNIK NEGERI MANADO", doc.internal.pageSize.width / 2, 15, { align: 'center' });

        // Judul tabel
        doc.setFontSize(15);
        doc.setFont('Helvetica', 'bold');
        doc.text("DAFTAR HADIR SEMESTER ANTARA", doc.internal.pageSize.width / 2, 25, { align: 'center' });

        // Isi form
        doc.setFontSize(10);
        doc.setFont('Helvetica', 'normal');
        const dataForm = [
            ["Nama Mahasiswa", `: ${dataSa?.namaMahasiswa}`],
            ["NIM", `: ${dataSa?.nim}`],
            ["Semester / Program Studi", `: ${dataSa?.semester} / ${dataSa.prodi}`],
            ["Mata Kuliah", `: ${dataSa?.matkul}`],
            ["Nilai Lama (Nilai Yudisium Jurusan)", `: ${dataSa?.nilaiLama}`],
            ["Tanggal Awal Perkuliahan", `: ${formatTanggal(dataJadwal?.tgl_mulai_kuliah)}`],
            ["Waktu Perbaikan", `: ${formatTanggal(dataSa?.dariTanggal)} Sampai tanggal ${formatTanggal(dataSa?.sampaiTanggal)}`]
        ];

        let y = 40;
        dataForm.forEach(([label, value]) => {
            doc.text(label, 15, y);
            doc.text(value, 80, y);
            y += 6;
        });

        // Kolom tabel kehadiran
        y += 3;
        doc.autoTable({
            startY: y,
            head: [
                [
                    'TATAP MUKA',
                    'HARI / TANGGAL',
                    'MATERI REMEDIAL / TUGAS / UJIAN ULANG'
                ]
            ],
            body: dataPertemuan.map((item) => ([
                `${item?.pertemuan_ke}`,
                formatTanggal(item?.tanggal_pertemuan),
                item.pertemuan_mahasiswa.length > 0 ? item.pertemuan_mahasiswa[0].topik_pribadi : ''
            ])),
            theme: 'grid',
            styles: {
                fontSize: 9,
                halign: 'center'
            },
            columnStyles: {
                0: { halign: 'center' },
                1: { halign: 'center' },
                2: { halign: 'center' }
            }
        });

        // Footer Catatan
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = doc.lastAutoTable?.settings.margin || { left: 10, right: 10 }; // fallback default 10

        y = doc.lastAutoTable.finalY + 5;
        doc.setFontSize(8);
        doc.setFont('Helvetica', 'italic');

        const catatan1 = "Catatan: Hasil Tugas dan Lembar Soal / Jawab Ujian Ulang harus dimasukkan ke program studi";
        const catatan2 = "untuk diarsip sebagai dokumen yang diperlukan untuk kepentingan audit.";

        doc.text(catatan1, margin.left, y, { maxWidth: pageWidth - margin.left - margin.right });
        doc.text(catatan2, margin.left, y + 4, { maxWidth: pageWidth - margin.left - margin.right });

        // Keterangan
        y += 12;
        doc.setFontSize(10);
        doc.setFont('Helvetica', 'normal');
        const kalimat = `Berdasarkan Hasil Ujian Ulang, maka mahasiswa atas nama ${dataSa?.namaMahasiswa} NIM ${dataSa?.nim} dengan ini dinyatakan TELAH MENGIKUTI PENGAJARAN REMEDIAL dan MEMASUKKAN TUGAS atau HASIL PRAKTEK serta MELAKSANAKKAN UJIAN ULANG sebagai PERSYARATAN PERBAIKAN NILAI. Untuk itu mahasiswa yang bersangkutan memperoleh hasil peraikan nilai sebagai berikut:`;
        doc.text(kalimat, margin.left, y, { maxWidth: pageWidth - margin.left - margin.right });

        // Bagian "Hasil Perbaikan Nilai Mahasiswa"
        y += 20;
        doc.setFontSize(10);
        doc.setFont('Helvetica', 'bold');
        doc.text('HASIL PERBAIKAN NILAI MAHASISWA', doc.internal.pageSize.width / 2, y, { align: 'center' });

        y += 8;
        doc.setFont('Helvetica', 'normal');
        const hasilPerbaikan = [
            [`Nama Mahasiswa`, `: ${dataSa?.namaMahasiswa || ''}`],
            [`NIM`, `: ${dataSa?.nim || ''}`],
            [`Semester / Program Studi`, `: ${dataSa?.semester} / ${dataSa?.prodi}`],
            [`Mata Kuliah / Jumlah SKS`, `: ${dataSa?.matkul}`],
            [`Bentuk Kompensasi`, `: `],
            [`Nilai Lama (Nilai Yudisium Jurusan)`, `Angka : ${konversiAngka(dataSa?.nilaiLama)}     Huruf : ${dataSa?.nilaiLama}`],
            [`Nilai Baru (Nilai Perbaikan)`, `Angka : ${konversiAngka(dataNilaiBaru?.nilaiBaru)}     Huruf : ${dataNilaiBaru?.nilaiBaru}`],
            [`Hari / Tanggal Penilaian`, `: ${showTanggal(dataNilaiBaru.tglUbahNilai)}`]
        ];

        hasilPerbaikan.forEach(([label, value]) => {
            doc.text(label, margin.left, y);
            doc.text(value, margin.left + 80, y);
            y += 6;
        });

        // Tanda tangan
        y += 10;
        doc.text(`Manado, `, pageWidth - 80, y);
        doc.text('Dosen Pengajar,', pageWidth - 80, y + 5);
        doc.text(`${dataSa.namaDosen}`, pageWidth - 80, y + 20);
        doc.text(`NIP: ${dataSa.nip}`, pageWidth - 80, y + 25);

        doc.text('Mengetahui,', margin.left, y);
        doc.text('Kaprodi,', margin.left, y + 5);
        doc.text(`${dataKaprodi.fullname}`, margin.left, y + 20);
        doc.text(`NIP: ${dataKaprodi.username}`, margin.left, y + 25);

        // Simpan file
        doc.save('hasil-nilai-mahasiswa.pdf');
    }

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

                            <h3>Hasil Semester Antara</h3>
                            <div>Data Hasil Semester Antara yang Anda ikuti</div><hr />

                            <Table striped bordered hover responsive size="sm">
                                <thead>
                                    <tr align="center">
                                        <th>#</th>
                                        <th>Mahasiswa</th>
                                        <th>Matkul</th>
                                        <th>Tahun Ajaran</th>
                                        <th>Nilai Baru</th>
                                        <th>Tanggal Diubah</th>
                                        <th>Opsi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {listMahasiswa.length > 0 ? (
                                        listMahasiswa.map((data, index) => (
                                            <tr key={index} align="center">
                                                <td>{index + 1}</td>
                                                <td>{data.mahasiswa.fullname}</td>
                                                <td>{data.matkul.namaMatkul}</td>
                                                <td>{data.jadwal.tahun_ajaran}</td>
                                                <td>
                                                    <b>{konversiAngka(data.nilaiBaru)} ({data.nilaiBaru})</b>
                                                </td>
                                                <td>
                                                    {showTanggal(data.tglUbahNilai)}
                                                </td>
                                                <td>
                                                    <Button size="sm" title="Download PDF" onClick={() => {
                                                        _downloadPdf(data)
                                                    }}>
                                                        <FaDownload />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="9" align="center">
                                                Belum ada perubahan nilai
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </Table>

                            {/* Pagination */}
                            <DynamicPagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                handlePageChange={handlePageChange}
                            />

                        </div>
                    </Col>
                </Row>
            </Container>
        </>
    )
}

export default Layout;