import { createBrowserRouter } from "react-router-dom";
import PublicRoute from "./components/PublicRoute";

// Public Router
import Homepage from "./pages/Homepage";

// Private Route - harus login
import AdminRoutes from "./components/roles/AdminRoute";
import MahasiswaRoutes from "./components/roles/MahasiswaRoute";
import DosenRoutes from "./components/roles/DosenRoute";
import KaprodiRoutes from "./components/roles/KaprodiRoute";
import HomeAbsensiMahasiswa from "./pages/Home.AbsensiMahasiswa";

// import OwnerRoutes from "./components/roles/OwnerRoute";

const router = createBrowserRouter([

    // Public Route
    { path: "/", element: <PublicRoute><Homepage /></PublicRoute>, },
    { path: "/absen", element: <PublicRoute><HomeAbsensiMahasiswa /></PublicRoute>, },

    // Private Route - Owner Routes
    { path: "/admin/*", element: <AdminRoutes /> },
    { path: "/mahasiswa/*", element: <MahasiswaRoutes /> },
    { path: "/dosen/*", element: <DosenRoutes /> },
    { path: "/kaprodi/*", element: <KaprodiRoutes /> },
    // { path: "/teknisi/*", element: <TeknisiRoutes /> },
])

export default router;