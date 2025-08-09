
import {
    FaBook,
    FaBookOpen,
    FaThLarge,
    FaUpload,
} from "react-icons/fa";
import { BiSolidReport } from "react-icons/bi";
import { MdChatBubble } from "react-icons/md";

const menuItemsMahasiswa = [
    {
        label: "Dashboard",
        link: "/mahasiswa/dashboard",
        icon: <FaThLarge size={30} className="nav-icon" />,
    },
    {
        label: "Semester Antara",
        link: "/mahasiswa/semester-antara",
        icon: <FaBookOpen size={30} className="nav-icon" />,
    },
    {
        label: "Materi SA",
        icon: <FaBook size={30} className="nav-icon" />,
        kategoriUsaha: 'Service HP & Laptop',
        jabatan: 'supervisor',
        children: [
            {
                label: "Upload Tugas",
                link: "/mahasiswa/upload-tugas",
                icon: <FaUpload size={30} className="nav-icon" />,
            },
            {
                label: "Hasil Nilai SA",
                link: "/mahasiswa/hasil-sa",
                icon: <BiSolidReport size={30} className="nav-icon" />,
            },
        ]
    },
    {
        label: "Chat Dengan Dosen", // Dashboard Teknisi
        link: "/mahasiswa/dashboard",
        icon: <MdChatBubble size={30} className="nav-icon" />,
    },
]



export default menuItemsMahasiswa;
