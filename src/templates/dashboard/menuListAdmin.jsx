
import {
    FaBook,
    FaBookOpen,
    FaFileSignature,
    FaNewspaper,
    FaThLarge,
    FaUserGraduate,
    FaUsers,
    FaUserTie,
} from "react-icons/fa";
import { BiSolidReport } from "react-icons/bi";
import { MdCategory } from "react-icons/md";
import { RiCalendarScheduleFill } from "react-icons/ri";

const menuItemsAdmin = [
    {
        label: "Dashboard",
        link: "/admin/dashboard",
        icon: <FaThLarge size={30} className="nav-icon" />,
    },
    {
        label: "Semester Antara",
        icon: <FaBook size={30} className="nav-icon" />,
        children: [
            {
                label: "Pendaftaran",
                link: "/admin/pendaftaran-sa",
                icon: <FaFileSignature size={30} className="nav-icon" />,
            },
            {
                label: "Data Mahasiswa SA",
                link: "/admin/mahasiswa-sa",
                icon: <FaUserGraduate size={30} className="nav-icon" />,
            },
            {
                label: "Hasil Nilai SA",
                link: "/admin/hasil-sa",
                icon: <BiSolidReport size={30} className="nav-icon" />,
            },
        ]
    },
    {
        label: "Data Mata Kuliah",
        link: "/admin/matkul",
        icon: <FaBookOpen size={30} className="nav-icon" />,
    },
    {
        label: "Data Jadwal SA",
        link: "/admin/jadwal-sa",
        icon: <RiCalendarScheduleFill size={30} className="nav-icon" />,
    },
    {
        label: "Kelola Akun",
        icon: <FaUsers size={30} className="nav-icon" />,
        children: [
            {
                label: "Akun Mahasiswa",
                link: "/admin/manage-mahasiswa",
                icon: <FaUserGraduate size={30} className="nav-icon" />,
            },
            {
                label: "Akun Dosen",
                link: "/admin/manage-dosen",
                icon: <FaUserTie size={30} className="nav-icon" />,
            },
        ]
    },
    {
        label: "Pengumuman",
        icon: <FaBook size={30} className="nav-icon" />,
        children: [
            {
                label: "Kelola Pengumuman",
                link: "/admin/manage-pengumuman",
                icon: <FaNewspaper size={30} className="nav-icon" />,
            },
            {
                label: "Manage Kategori",
                link: "/admin/manage-kategori",
                icon: <MdCategory size={30} className="nav-icon" />,
            },
        ]
    },

]



export default menuItemsAdmin;
