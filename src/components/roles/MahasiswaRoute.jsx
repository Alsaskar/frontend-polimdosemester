import { Routes, Route } from 'react-router-dom'
import PrivateRoute from '../PrivateRoute'
import { useDispatch, useSelector } from 'react-redux';
import { getUserData, logout } from '../../redux/slices/authSlice'
import { useEffect } from 'react'
import { Spinner } from 'react-bootstrap';
import isTokenExpired from '../../utils/tokenExpired'
import { Navigate, useNavigate } from 'react-router-dom';

import DashboardMahasiswa from '../../pages/Mahasiswa.Dashboard'
import ChangePassMahasiswa from '../../pages/Mahasiswa.ChangePass';
import MahasiswaSemesterAntara from '../../pages/Mahasiswa.SemesterAntara';
import MahasiswaUploadTugas from '../../pages/Mahasiswa.UploadTugas';
import MahasiswaPertemuan from '../../pages/Mahasiswa.Pertemuan';
import MahasiswaHasilSA from '../../pages/Mahasiswa.HasilSA';

const MahasiswaRoutes = () => {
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
                <PrivateRoute allowedRoles={['mahasiswa']}>
                    <DashboardMahasiswa />
                </PrivateRoute>
            } />

            {/* Semester Antara */}
            <Route path='/semester-antara' element={
                <PrivateRoute allowedRoles={['mahasiswa']}>
                    <MahasiswaSemesterAntara />
                </PrivateRoute>
            } />

            {/* Upload Tugas */}
            <Route path='/upload-tugas' element={
                <PrivateRoute allowedRoles={['mahasiswa']}>
                    <MahasiswaUploadTugas />
                </PrivateRoute>
            } />

            {/* Hasil Semester Antara */}
            <Route path='/hasil-sa' element={
                <PrivateRoute allowedRoles={['mahasiswa']}>
                    <MahasiswaHasilSA />
                </PrivateRoute>
            } />

            {/* Change Password */}
            <Route path='/change-pass' element={
                <PrivateRoute allowedRoles={['mahasiswa']}>
                    <ChangePassMahasiswa />
                </PrivateRoute>
            } />

            {/* Pertemuan */}
            <Route path='/pertemuan/:jadwalId' element={
                <PrivateRoute allowedRoles={['mahasiswa']}>
                    <MahasiswaPertemuan />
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

export default MahasiswaRoutes;