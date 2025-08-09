import { Routes, Route } from 'react-router-dom'
import PrivateRoute from '../PrivateRoute'
import { useDispatch, useSelector } from 'react-redux';
import { getUserData, logout } from '../../redux/slices/authSlice'
import { useEffect } from 'react'
import { Spinner } from 'react-bootstrap';
import isTokenExpired from '../../utils/tokenExpired'
import { Navigate, useNavigate } from 'react-router-dom';

import DashboardDosen from '../../pages/Dosen.Dashboard';
import ChangePassDosen from '../../pages/Dosen.ChangePass';
import DosenPengajuanSAMahasiswa from '../../pages/Dosen.PengajuanSAMahasiswa';
import DosenListMahasiswaSA from '../../pages/Dosen.ListMahasiswaSA';
import DosenDetailSemesterAntara from '../../pages/Dosen.DetailSemesterAntara';
import DosenManagePertemuan from '../../pages/Dosen.ManagePertemuan';
import DosenManageKehadiran from '../../pages/Dosen.ManageKehadiran';
import DosenNilaiMahasiswa from '../../pages/Dosen.NilaiMahasiswa';
import DosenUbahNilaiMahasiswa from '../../pages/Dosen.UbahNilaiMahasiswa';
import DosenDataNilaiMahasiswa from '../../pages/Dosen.DataNilaiMahasiswa';

const DosenRoutes = () => {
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
                <PrivateRoute allowedRoles={['dosen']}>
                    <DashboardDosen />
                </PrivateRoute>
            } />

            {/* Data Pengajuan SA Mahasiswa */}
            <Route path='/pengajuan-mahasiswa' element={
                <PrivateRoute allowedRoles={['dosen']}>
                    <DosenPengajuanSAMahasiswa />
                </PrivateRoute>
            } />

            {/* Data Mahasiswa Yang Mengikuti SA */}
            <Route path='/mahasiswa-sa' element={
                <PrivateRoute allowedRoles={['dosen']}>
                    <DosenListMahasiswaSA />
                </PrivateRoute>
            } />

            {/* Manage Pertemuan */}
            <Route path='/manage-pertemuan' element={
                <PrivateRoute allowedRoles={['dosen']}>
                    <DosenManagePertemuan />
                </PrivateRoute>
            } />

            {/* Nilai Mahasiswa */}
            <Route path='/nilai-mahasiswa' element={
                <PrivateRoute allowedRoles={['dosen']}>
                    <DosenNilaiMahasiswa />
                </PrivateRoute>
            } />

            {/* Data Nilai Mahasiswa */}
            <Route path='/data-nilai-mahasiswa' element={
                <PrivateRoute allowedRoles={['dosen']}>
                    <DosenDataNilaiMahasiswa />
                </PrivateRoute>
            } />

            {/* Nilai Mahasiswa */}
            <Route path='/ubah-nilai' element={
                <PrivateRoute allowedRoles={['dosen']}>
                    <DosenUbahNilaiMahasiswa />
                </PrivateRoute>
            } />

            {/* Change Password */}
            <Route path='/change-pass' element={
                <PrivateRoute allowedRoles={['dosen']}>
                    <ChangePassDosen />
                </PrivateRoute>
            } />

            {/* Manage Kehadiran */}
            <Route path='/kehadiran/:pertemuanId' element={
                <PrivateRoute allowedRoles={['dosen']}>
                    <DosenManageKehadiran />
                </PrivateRoute>
            } />

            {/* Data Mahasiswa Yang Mengikuti SA */}
            <Route path='/detail-sa/:id' element={
                <PrivateRoute allowedRoles={['dosen']}>
                    <DosenDetailSemesterAntara />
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

export default DosenRoutes;