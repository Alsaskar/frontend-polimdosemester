import { Offcanvas } from "react-bootstrap";
import './style.css'
import { useRef, useEffect, useState } from "react";
import {
    FaCog,
    FaSignOutAlt,
    FaChevronRight
} from "react-icons/fa";
import logoPolimdo from '../../assets/logo-polimdo.png';

import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../../redux/slices/authSlice";
import menuItemsMahasiswa from "./menuListMahasiswa";

const SidebarMahasiswa = ({ dataUser, show, handleClose, mobile }) => {
    const sidebarRef = useRef(null);
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const [showAlert, setShowAlert] = useState(false)

    const [activeDropdown, setActiveDropdown] = useState(null);
    const [submenuHeights, setSubmenuHeights] = useState({});
    const submenuRefs = useRef({});

    const toggleDropdown = (index) => {
        if (activeDropdown === index) {
            setActiveDropdown(null);
            setSubmenuHeights((prev) => ({ ...prev, [index]: 0 }));
        } else {
            const el = submenuRefs.current[index];
            if (el) {
                const fullHeight = el.scrollHeight;
                setSubmenuHeights((prev) => ({ ...prev, [index]: fullHeight }));
            }
            setActiveDropdown(index);
        }
    };

    useEffect(() => {
        if (mobile) {
            const handleClickOutside = (event) => {
                if (sidebarRef.current && !sidebarRef.current.contains(event.target)) {
                    handleClose();
                }
            };

            // Menambahkan event listener
            document.addEventListener("mousedown", handleClickOutside);

            // Menghapus event listener saat komponen dibongkar
            return () => {
                document.removeEventListener("mousedown", handleClickOutside);
            };
        }
    }, [handleClose]);

    const _handleLogout = () => {
        dispatch(logout())
        navigate('/masuk')
    }

    const SidebarContent = () => {
        return (
            <>
                <div className="header-sidebar justify-content-center">
                    <center>
                        <img
                            src={logoPolimdo}
                            alt="Foto Polimdo"
                            className="rounded-circle"
                            style={{ height: '70px' }}
                        />
                    </center>
                    <h5 className="mt-3 text-center text-white">{dataUser.user.fullname}</h5>
                </div><hr />
                <nav>
                    <ul className="list-unstyled">
                        {menuItemsMahasiswa.map((item, index) => (
                            <li key={index} className="mb-1">
                                {item.children ? (
                                    <div>
                                        <span
                                            className="nav-link text-white d-flex justify-content-between align-items-center menu-dropdown"
                                            style={{ cursor: 'pointer' }}
                                            onClick={() => toggleDropdown(index)}
                                        >
                                            <div className="menu-label">
                                                {item.icon} <span>{item.label}</span>
                                            </div>
                                            <FaChevronRight className={`arrow-icon ${activeDropdown === index ? 'rotate' : ''}`} />
                                        </span>
                                        <ul
                                            className={`submenu list-unstyled ps-4 ${activeDropdown === index ? 'show' : ''}`}
                                            ref={(el) => (submenuRefs.current[index] = el)}
                                            style={{
                                                maxHeight: activeDropdown === index ? submenuHeights[index] : 0,
                                                opacity: activeDropdown === index ? 1 : 0,
                                            }}
                                        >
                                            {item.children.map((child, cIndex) => (
                                                <li key={cIndex}>
                                                    <Link to={child.link} className="nav-link list-dropdown-menu">{child.icon} {child.label}</Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ) : (
                                    <Link to={item.link} className="nav-link text-white d-block">
                                        {item.icon} <span>{item.label}</span>
                                    </Link>
                                )}
                            </li>
                        ))}
                        <hr />
                        <li>
                            <Link to="/mahasiswa/change-pass" className="nav-link text-white d-block">
                                <FaCog size={30} className="nav-icon" /> <span>Ganti Password</span>
                            </Link>
                        </li>
                        <li>
                            <Link onClick={_handleLogout} className="nav-link text-white d-block">
                                <FaSignOutAlt size={30} className="nav-icon" /> <span>Keluar</span>
                            </Link>
                        </li>
                        <hr />
                        <div className="footer">
                            <div className="text-white text-center">Ⓒ 2025 Polimdo. All rights reserved</div>
                        </div>
                    </ul>
                </nav>
            </>
        )
    }

    return (
        <>
            {mobile ? (
                // Sidebar Mobile menggunakan Offcanvas
                <Offcanvas show={show} onHide={handleClose} backdrop={false} scroll={true} className="custom-sidebar">
                    <Offcanvas.Header closeButton></Offcanvas.Header>
                    <Offcanvas.Body>
                        <SidebarContent />
                    </Offcanvas.Body>
                </Offcanvas>
            ) : (
                // Sidebar Desktop Statis
                <div ref={sidebarRef} className="custom-sidebar d-none d-lg-block no-transition">
                    <SidebarContent />
                </div>
            )}
        </>
    );
}

export default SidebarMahasiswa;