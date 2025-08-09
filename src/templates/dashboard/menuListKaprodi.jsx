
import {
    FaBook,
    FaThLarge,
} from "react-icons/fa";
import { IoIosSend } from "react-icons/io";
import { BiSolidReport } from "react-icons/bi";

const menuItemsKaprodi = [
    {
        label: "Dashboard",
        link: "/kaprodi/dashboard",
        icon: <FaThLarge size={30} className="nav-icon" />,
    },
    {
        label: "Pendaftaran Mahasiswa",
        link: "/kaprodi/pendaftaran-sa",
        icon: <IoIosSend size={30} className="nav-icon" />,
    },
    {
        label: "Mahasiswa SA",
        link: "/kaprodi/mahasiswa-sa",
        icon: <FaBook size={30} className="nav-icon" />,
    },
    {
        label: "Hasil Nilai Mahasiswa", 
        link: "/kaprodi/hasil-sa",
        icon: <BiSolidReport size={30} className="nav-icon" />,
    },
    // {
    //     label: "Kelola Produk",
    //     icon: <FaLaptop size={30} className="nav-icon" />,
    //     kategoriUsaha: 'Service HP & Laptop',
    //     jabatan: 'supervisor',
    //     children: [
    //         {
    //             label: "Data Produk",
    //             link: "/karyawan/produk",
    //             icon: <FaBuffer size={30} className="nav-icon" />,
    //         },
    //         {
    //             label: "Stok Masuk",
    //             link: "/karyawan/stok-masuk",
    //             icon: <FaBox size={30} className="nav-icon" />,
    //         },
    //         {
    //             label: "Stok Keluar",
    //             link: "/karyawan/stok-keluar",
    //             icon: <FaBoxOpen size={30} className="nav-icon" />,
    //         },
    //         {
    //             label: "Buat Kode Produk",
    //             link: "/karyawan/create-kode-produk",
    //             icon: <FaBarcode size={30} className="nav-icon" />,
    //         },
    //     ]
    // },
]



export default menuItemsKaprodi;
