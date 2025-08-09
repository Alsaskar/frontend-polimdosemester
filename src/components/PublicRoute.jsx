import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

const PublicRoute = ({children}) => {
    const { isAuthenticated } = useSelector((state) => state.auth);
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (isAuthenticated) {
        // Jika pengguna sudah login, arahkan ke halaman dashboard
        return <Navigate to={`/${role}/dashboard`} replace />;
    }

    // Jika belum login, izinkan akses ke halaman ini
    return children;
}

export default PublicRoute;