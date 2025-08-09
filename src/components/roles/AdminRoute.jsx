import { Routes, Route } from 'react-router-dom'
import PrivateRoute from '../PrivateRoute'
import { useDispatch, useSelector } from 'react-redux';
import { getUserData, logout } from '../../redux/slices/authSlice'
import { useEffect } from 'react'
import { Spinner } from 'react-bootstrap';
import isTokenExpired from '../../utils/tokenExpired'
import { Navigate, useNavigate } from 'react-router-dom';

import DashboardAdmin from '../../pages/Admin.Dashboard';
import ChangePassAdmin from '../../pages/Admin.ChangePass'

import AdminManageMahasiswa from '../../pages/Admin.ManageMahasiswa';
import AdminManageDosen from '../../pages/Admin.ManageDosen';
import AdminManagePengumuman from '../../pages/Admin.ManagePengumuman';
import AdminManageKategoriPengumuman from '../../pages/Admin.ManageKategori';
import AdminPendaftaranSA from '../../pages/Admin.DataPendaftaranSA';
import AdminDataMahasiswaSA from '../../pages/Admin.DataMahasiswaSA';
import AdminManageMatkul from '../../pages/Admin.ManageMatkul';
import AdminJadwalSA from '../../pages/Admin.ManageJadwalSA';
import AdminHasilSA from '../../pages/Admin.HasilSA';

const AdminRoutes = () => {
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
                <PrivateRoute allowedRoles={['admin']}>
                    <DashboardAdmin />
                </PrivateRoute>
            } />

            {/* Manage Mahasiswa */}
            <Route path='/manage-mahasiswa' element={
                <PrivateRoute allowedRoles={['admin']}>
                    <AdminManageMahasiswa />
                </PrivateRoute>
            } />

            {/* Manage Dosen */}
            <Route path='/manage-dosen' element={
                <PrivateRoute allowedRoles={['admin']}>
                    <AdminManageDosen />
                </PrivateRoute>
            } />

            {/* Change Password */}
            <Route path='/change-pass' element={
                <PrivateRoute allowedRoles={['admin']}>
                    <ChangePassAdmin />
                </PrivateRoute>
            } />

            {/* Manage Pengumuman */}
            <Route path='/manage-pengumuman' element={
                <PrivateRoute allowedRoles={['admin']}>
                    <AdminManagePengumuman />
                </PrivateRoute>
            } />

            {/* Manage Kategori */}
            <Route path='/manage-kategori' element={
                <PrivateRoute allowedRoles={['admin']}>
                    <AdminManageKategoriPengumuman />
                </PrivateRoute>
            } />

            {/* Pendaftaran SA */}
            <Route path='/pendaftaran-sa' element={
                <PrivateRoute allowedRoles={['admin']}>
                    <AdminPendaftaranSA />
                </PrivateRoute>
            } />

            {/* Manage Mahasiswa SA */}
            <Route path='/mahasiswa-sa' element={
                <PrivateRoute allowedRoles={['admin']}>
                    <AdminDataMahasiswaSA />
                </PrivateRoute>
            } />

            {/* Manage Matkul */}
            <Route path='/matkul' element={
                <PrivateRoute allowedRoles={['admin']}>
                    <AdminManageMatkul />
                </PrivateRoute>
            } />

            {/* Manage Jadwal SA */}
            <Route path='/jadwal-sa' element={
                <PrivateRoute allowedRoles={['admin']}>
                    <AdminJadwalSA />
                </PrivateRoute>
            } />

            {/* Hasil SA */}
            <Route path='/hasil-sa' element={
                <PrivateRoute allowedRoles={['admin']}>
                    <AdminHasilSA />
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

export default AdminRoutes;