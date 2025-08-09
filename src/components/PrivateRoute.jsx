import { Spinner } from "react-bootstrap";
import { useSelector, useDispatch } from "react-redux";
import { Navigate } from "react-router-dom";

const PrivateRoute = ({children, allowedRoles}) => {
    const dispatch = useDispatch();
    const { isAuthenticated } = useSelector((state) => state.auth)
    const role = localStorage.getItem('role');
    
    if (!isAuthenticated) {
        // Jika tidak terautentikasi, arahkan ke halaman login
        return <Navigate to="/" replace />;
    }

    if (!allowedRoles.includes(role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return children;
}

export default PrivateRoute;