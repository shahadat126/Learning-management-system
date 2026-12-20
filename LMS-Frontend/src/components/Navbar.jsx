
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const role = user?.role;

  const menuItems = {
    admin: [
      { label: "Home", path: "/student/courses" },
      { label: "Users", path: "/admin/users" },
      { label: "Categories", path: "/admin/categories" },
      { label: "Courses", path: "/admin/courses" },
      { label: "Create Course", path: "/admin/courses/create" },
      { label: "Payments", path: "/admin/payments" },
      { label: "Profile", path: "/admin/profile" },
    ],

    teacher: [
      { label: "Home", path: "/student/courses" },
      { label: "My Courses", path: "/teacher/courses" },
      { label: "Create Course", path: "/teacher/courses/create" },
      { label: "Profile", path: "/teacher/profile" },
    ],

    student: [
      { label: "Home", path: "/student/courses" },
      { label: "My Courses", path: "/student/my-courses" },
      { label: "Payment History", path: "/student/payment-history" },
      { label: "Certificates", path: "/student/certificates" },
      { label: "Profile", path: "/student/profile" },
    ],

    guest: [
      { label: "Home", path: "/student/courses" },
      
    ],
  };

  const links = menuItems[role] || menuItems.guest;

  // Logout
  const handleLogout = async () => {
    setMenuOpen(false);

    navigate("/student/courses", { replace: true });

    await logout();
  };

  return (
    <nav className="navbar navbar-expand-lg lms-navbar sticky-top">
      <div className="container-fluid px-lg-4">

        {/* Brand */}
        <NavLink
          className="navbar-brand lms-brand"
          to="/student/courses"
          onClick={() => setMenuOpen(false)}
        >
          <span className="brand-icon">
            <i className="bi bi-mortarboard-fill"></i>
          </span>
          LMS
          <span className="brand-dot">.</span>
        </NavLink>

        {/* Mobile Toggle */}
        <button
          className="navbar-toggler lms-toggler"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-controls="mainNavbar"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navigation */}
        <div
          className={`collapse navbar-collapse ${
            menuOpen ? "show" : ""
          }`}
          id="mainNavbar"
        >
          <ul className="navbar-nav mx-lg-auto my-3 my-lg-0">

            {links.map((item) => (
              <li className="nav-item mx-lg-1" key={item.label}>
                <NavLink
                  to={item.path}
                  end={item.path === "/student/courses"}
                  className={({ isActive }) =>
                    `nav-link lms-nav-link ${
                      isActive ? "active" : ""
                    }`
                  }
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}

          </ul>

          {/* Right Side */}
          <div className="lms-user-section">

            {user && (
              <div className="lms-user-info">

                {user?.profile_image ? (
                  <img
                    src={user.profile_image}
                    alt="Profile"
                    className="lms-navbar-avatar"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <i className="bi bi-person-circle"></i>
                )}

                <span>{user?.username}</span>

                <span className="lms-role">{role}</span>

              </div>
            )}

            {/* Login / Logout */}
            {!user ? (
              <NavLink
                to="/login"
                className="btn btn-success"
                onClick={() => setMenuOpen(false)}
              >
                Login
              </NavLink>
            ) : (
              <button
                className="lms-logout-btn"
                onClick={handleLogout}
              >
                <i className="bi bi-box-arrow-right me-1"></i>
                Logout
              </button>
            )}

          </div>

        </div>
      </div>
    </nav>
  );
}

export default Navbar;
