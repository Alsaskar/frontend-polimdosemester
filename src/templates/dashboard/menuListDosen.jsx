
import {
    FaAward,
    FaBook,
    FaThLarge,
    FaUsers,
} from "react-icons/fa";
import { IoIosSend, IoIosPeople } from "react-icons/io";
import { BiSolidReport } from "react-icons/bi";


const menuItemsDosen = [
    {
        label: "Dashboard",
        link: "/dosen/dashboard",
        icon: <FaThLarge size={30} className="nav-icon" />,
    },
    {
        label: "Pendaftaran Mahasiswa",
        link: "/dosen/pengajuan-mahasiswa",
        icon: <IoIosSend size={30} className="nav-icon" />,
    },
    {
        label: "Buat Pertemuan",
        link: "/dosen/manage-pertemuan",
        icon: <IoIosPeople size={30} className="nav-icon" />,
    },
    {
        label: "Mahasiswa SA",
        link: "/dosen/mahasiswa-sa",
        icon: <FaBook size={30} className="nav-icon" />,
    },
    {
        label: "Nilai Mahasiswa",
        icon: <BiSolidReport size={30} className="nav-icon" />,
        kategoriUsaha: 'Service HP & Laptop',
        jabatan: 'supervisor',
        children: [
            {
                label: "Beri Nilai/Ubah Nilai",
                link: "/dosen/nilai-mahasiswa",
                icon: <FaAward size={30} className="nav-icon" />,
            },
            {
                label: "Data Mahasiswa",
                link: "/dosen/data-nilai-mahasiswa",
                icon: <FaUsers size={30} className="nav-icon" />,
            },
        ]
    },
]



export default menuItemsDosen;
