
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';

function Index({ userRole }) {

  // Allows navigation after logging out
  const navigate = useNavigate();

  // Logout function
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');

    // Redirect to login page
    navigate('/patient/login-signup');

    // Refresh the application state
    window.location.reload();
  };

  return (
    <Navbar bg="primary" data-bs-theme="dark" expand="lg">
      <Container>

        {/* Website logo */}
        <Navbar.Brand as={Link} to="/">
          MedRes
        </Navbar.Brand>

        {/* Mobile navigation toggle */}
        <Navbar.Toggle aria-controls="main-navbar" />

        <Navbar.Collapse id="main-navbar">

          <Nav className="me-auto">

            {/* PATIENT NAVIGATION */}
            {userRole === 'patient' && (
              <>
                <Nav.Link as={Link} to="/appointmentList">
                  My Appointments
                </Nav.Link>

                <Nav.Link as={Link} to="/patient/doctors">
                  Doctors
                </Nav.Link>

                <Nav.Link as={Link} to="/patient/medical-records">
                  Medical Records
                </Nav.Link>

                <Nav.Link as={Link} to="/patient/profile">
                  Profile
                </Nav.Link>
              </>
            )}

            {/* ADMIN NAVIGATION */}
            {userRole === 'admin' && (
              <>
                <Nav.Link as={Link} to="/admindashboard">
                  Dashboard
                </Nav.Link>

                <Nav.Link as={Link} to="/admin/patients">
                  Patients
                </Nav.Link>

                <Nav.Link as={Link} to="/admin/doctors">
                  Doctors
                </Nav.Link>

                <Nav.Link as={Link} to="/admin/offices">
                  Offices
                </Nav.Link>

                <Nav.Link as={Link} to="/appointmentList">
                  Appointments
                </Nav.Link>
              </>
            )}

            {/* DOCTOR NAVIGATION */}
            {userRole === 'doctor' && (
              <>
                <Nav.Link as={Link} to="/doctordashboard">
                  Dashboard
                </Nav.Link>

                <Nav.Link as={Link} to="/doctor/patients">
                  My Patients
                </Nav.Link>

                <Nav.Link as={Link} to="/appointmentList">
                  Appointments
                </Nav.Link>

                <Nav.Link as={Link} to="/doctor/profile">
                  Profile
                </Nav.Link>
              </>
            )}

            {/* GUEST NAVIGATION */}
            {userRole === 'guest' && (
              <>
                <Nav.Link as={Link} to="/">
                  Home
                </Nav.Link>

                <Nav.Link as={Link} to="/about">
                  About Us
                </Nav.Link>

                <Nav.Link as={Link} to="/contact">
                  Contact Us
                </Nav.Link>

                <Nav.Link as={Link} to="/appointmentsGuest">
                  Appointments
                </Nav.Link>

                <Nav.Link as={Link} to="/partners/login-signup">
                  Partner Login/Signup
                </Nav.Link>
              </>
            )}

          </Nav>

          {/* LOGIN AND LOGOUT */}
          <Nav className="justify-content-end">

            {userRole === 'guest' ? (
              <Nav.Link as={Link} to="/patient/login-signup">
                Login/Signup
              </Nav.Link>
            ) : (
              <Nav.Link onClick={handleLogout}>
                Logout
              </Nav.Link>
            )}

          </Nav>

        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default Index;
