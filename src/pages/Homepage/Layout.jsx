import LogoPolimdo from '../../assets/logo-polimdo.png';
import { Formik } from 'formik'
import { useEffect, useState } from 'react';
import * as Yup from 'yup'
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from "react-router-dom";
import { Form, Spinner } from "react-bootstrap";
import { unwrapResult } from '@reduxjs/toolkit';
import ToastAlert from '../../components/ToastAlert'
import { login, getUserData } from '../../redux/slices/authSlice'
import './homepage.css'

const validationSchema = Yup.object().shape({
    username: Yup.string().required("Username masih kosong"),
    password: Yup.string().required("Password masih kosong"),
})

const Layout = () => {
    const [show, setShow] = useState(false);
    const [progress, setProgress] = useState(100);
    const navigate = useNavigate()
    const dispatch = useDispatch();
    const { loading, error } = useSelector((state) => state.auth);

    const _handleSubmit = async (values) => {
        const username = values.username;
        const password = values.password;

        try {
            const result = await dispatch(login({ username, password })).then(unwrapResult);
            await dispatch(getUserData()).then(unwrapResult);
            const role = result.role; // Ambil role setelah login

            navigate(`/${role}/dashboard`)
        } catch (err) {
            console.log(err);
        }
    }

    useEffect(() => {
        if (error) { // jika gagal login, munculkan toast
            setShow(true)
            setProgress(100);

            let interval = setInterval(() => {
                setProgress((prev) => {
                    if (prev <= 0) {
                        clearInterval(interval);
                        setTimeout(() => {
                            setShow(false);
                        }, 500);

                        return 0;
                    }

                    return prev - 2;
                });
            }, 100);
        }
    }, [error])

    useEffect(() => {
        document.body.classList.add("hero-page");
    }, []);

    return (
        <>
            <ToastAlert
                title="Oppss..."
                message={error}
                onClose={() => setShow(false)}
                show={show}
                bg="danger"
                progress={progress}
            />

            <section id="login-page">
                <div className="container">
                    <div className="row justify-content-center" style={{ marginTop: '80px', marginBottom: '50px' }}>
                        <div className="col-md-6">
                            <div className="card shadow" style={{ backgroundColor: '#268eec' }}>
                                <div className="card-body text-white">

                                    <center><img src={LogoPolimdo} alt="Logo Polimdo" style={{ height: '200px' }} /></center>
                                    <h2 className='mt-3 text-center'>Sistem Portal Semester Antara</h2><hr />

                                    <h5>Masuk Dashboard</h5>

                                    <Formik
                                        initialValues={{
                                            username: '',
                                            password: ''
                                        }}
                                        onSubmit={_handleSubmit}
                                        validationSchema={validationSchema}
                                    >

                                        {({ errors, touched, handleSubmit, handleChange }) => (

                                            <form action="" className='mt-3' onSubmit={handleSubmit}>
                                                <Form.Group className="mb-3">
                                                    <Form.Control
                                                        type="username"
                                                        placeholder="Username"
                                                        onChange={handleChange}
                                                        id="username"
                                                        isInvalid={touched.username && errors.username ? true : false}
                                                    />

                                                    <Form.Control.Feedback type="invalid">
                                                        {errors.username}
                                                    </Form.Control.Feedback>
                                                </Form.Group>
                                                <Form.Group className="mb-3">
                                                    <Form.Control
                                                        type="password"
                                                        placeholder="Password"
                                                        onChange={handleChange}
                                                        id="password"
                                                        isInvalid={touched.password && errors.password ? true : false}
                                                    />

                                                    <Form.Control.Feedback type="invalid">
                                                        {errors.password}
                                                    </Form.Control.Feedback>
                                                </Form.Group>

                                                <div className="row">
                                                    <div className="col-md-4">
                                                        {loading ?
                                                            <button type="button" className="btn btn-outline-light w-100" style={{ height: '40px' }} disabled={true}>
                                                                <Spinner animation="border" size='sm' />
                                                            </button>
                                                            : <button type="submit" className="btn btn-outline-light w-100" style={{ height: '40px' }}>Masuk</button>}
                                                    </div>
                                                </div>

                                            </form>
                                        )}

                                    </Formik>

                                </div>
                            </div>

                            <div className="mt-4 text-center">Copyright 2025 All rights reserved by Politeknik Negeri Manado</div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default Layout