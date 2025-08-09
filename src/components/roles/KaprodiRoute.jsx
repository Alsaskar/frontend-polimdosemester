import { Routes, Route } from 'react-router-dom'
import PrivateRoute from '../PrivateRoute'
import { useDispatch, useSelector } from 'react-redux';
import { getUserData, logout } from '../../redux/slices/authSlice'
import { useEffect } from 'react'
import { Spinner } from 'react-bootstrap';
import isTokenExpired from '../../utils/tokenExpired'
import { Navigate, useNavigate } from 'react-router-dom';

import DashboardKaprodi from '../../pages/Kaprodi.Dashboard';
import ChangePassKaprodi from '../../pages/Kaprodi.ChangePass';
import KaprodiPendaftaranSA from '../../pages/Kaprodi.DataPendaftaranSA';
import KaprodiDataMahasiswaSA from '../../pages/Kaprodi.DataMahasiswaSA';
import KaprodiHasilSA from '../../pages/Kaprodi.HasilSA';

const KaprodiRoutes = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user, loading, isAuthenticated } = useSelector((state) => state.auth);
    const token = localStorage.getItem('token');

    useEffect(() => {
        // cek apakah token kadaluarsa
        if (token && isTokenExpired(token)) {
            dispatch(logout())
            navigate('/')

            return;
        }

        if (isAuthenticated && !user && !loading) {
            dispatch(getUserData())
        }
    }, [dispatch, user, isAuthenticated, navigate])

    if (loading) {
        return <center><Spinner size="lg" className="mt-5" /></center>
    }

    return (
        <Routes>

            {/* Dashboard */}
            <Route path='/dashboard' element={
                <PrivateRoute allowedRoles={['kaprodi']}>
                    <DashboardKaprodi />
                </PrivateRoute>
            } />

            {/* Change Password */}
            <Route path='/change-pass' element={
                <PrivateRoute allowedRoles={['kaprodi']}>
                    <ChangePassKaprodi />
                </PrivateRoute>
            } />

            {/* Pendaftaran SA */}
            <Route path='/pendaftaran-sa' element={
                <PrivateRoute allowedRoles={['kaprodi']}>
                    <KaprodiPendaftaranSA />
                </PrivateRoute>
            } />

            {/* Manage Mahasiswa SA */}
            <Route path='/mahasiswa-sa' element={
                <PrivateRoute allowedRoles={['kaprodi']}>
                    <KaprodiDataMahasiswaSA />
                </PrivateRoute>
            } />

            {/* Hasil SA */}
            <Route path='/hasil-sa' element={
                <PrivateRoute allowedRoles={['kaprodi']}>
                    <KaprodiHasilSA />
                </PrivateRoute>
            } />

            {/* Settings */}
            {/* <Route path='/setting' element={
                <PrivateRoute allowedRoles={['owner']}>
                    {user ? (
                        isEmailVerified ? <SettingOwner /> : <Navigate to="/verifikasi-email" replace />
                    ) : (
                        <p>Data user tidak ada.</p>
                    )}
                </PrivateRoute>
            } /> */}

            {/* Verifikasi Email - Mengirim Ulang Link Verifikasi */}
            {/* <Route path='/verifikasi-email' element={<PrivateRoute allowedRoles={['owner']}> <VerifikasiEmail /> </PrivateRoute>} /> */}

        </Routes>
    )
}

export default KaprodiRoutes;