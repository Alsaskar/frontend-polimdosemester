import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { urlApi } from '../../config';
import axios from 'axios';

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
    try {
        const res = await axios.post(`${urlApi}/auth/login`, credentials);
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('role', res.data.role);

        return res.data;
    } catch (err) {
        return rejectWithValue(err.response.data.message);
    }
})

export const getUserData = createAsyncThunk('auth', async (_, { rejectWithValue }) => {
    const token = localStorage.getItem('token');

    try {
        
        const res = await axios.get(`${urlApi}/auth`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        return res.data;
    } catch (err) {
        return rejectWithValue(err.response.data.message);
    }
});

const initialState = {
    user: null,
    isAuthenticated: false,
    loading: false,
    error: null,
    success: false,
    message: null,
    isSendLoading: false
}

// jika token ada tetap di set isAuthenticated jadi true
if (localStorage.getItem('token')) {
    initialState.isAuthenticated = true;
}

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        logout: (state) => {
            state.user = null;
            state.isAuthenticated = false;
            state.loading = false;
            state.error = null;
            localStorage.removeItem('token');
            localStorage.removeItem('role');
        },
    },
    extraReducers: (builder) => {
        builder
            // login
            .addCase(login.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(login.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload;
                state.isAuthenticated = true;
            })
            .addCase(login.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // data user yg sedang login
            .addCase(getUserData.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getUserData.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload; // simpan data pengguna
                state.isAuthenticated = true;
            })
            .addCase(getUserData.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
    },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;