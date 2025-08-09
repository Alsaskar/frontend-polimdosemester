import { Navbar, Nav, Container, Button } from "react-bootstrap";
import { FaBars } from "react-icons/fa";
import { Link } from "react-router-dom";

const Header = ({namaUser, showSidebar}) => {
    return(
        <>
            {/* Navbar */}
            <Navbar bg="light" expand="lg" className="custom-navbar">
                <Container fluid>
                    <Button variant="primary" onClick={showSidebar} className="d-lg-none">
                        <FaBars size={20} />
                    </Button>
                    <Link href={`/${localStorage.getItem('role')}/dashboard`} className="navbar-brand d-block d-lg-none">Portal Semester Antara</Link>

                    <Navbar.Collapse id="basic-navbar-nav" className="justify-content-end">
                        <Nav>
                            <Nav.Item>
                                <span className="ml-2">Masuk Sebagai: <b>{namaUser}</b></span>
                            </Nav.Item>
                        </Nav>
                    </Navbar.Collapse>
                </Container>

            </Navbar>
        </>
    )
}

export default Header;