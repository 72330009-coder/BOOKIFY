import React, { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import "../styles/NavBar.css";

function NavBar() {

  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("token"))
  );

  const [userRole, setUserRole] = useState(
    JSON.parse(localStorage.getItem("user") || "null")?.role || "user"
  );

  const navigate = useNavigate();

  // CHECK LOGIN STATUS AND USER ROLE
  useEffect(() => {

    function checkLogin() {

      setIsLoggedIn(Boolean(localStorage.getItem("token")));

      const user = JSON.parse(
        localStorage.getItem("user") || "null"
      );

      setUserRole(user?.role || "user");
    }

    window.addEventListener("authChanged", checkLogin);

    return () => {
      window.removeEventListener("authChanged", checkLogin);
    };

  }, []);

  // LOGOUT FUNCTION
  function handleLogout() {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setIsLoggedIn(false);
    setUserRole("user");

    window.dispatchEvent(new Event("authChanged"));

    alert("You have logged out successfully!");

    navigate("/login");

  }

  return (

    <nav className="navbar">

      {/* LOGO */}

      <Link to="/" className="navbar-logo">

        <span className="logo-icon">📖</span>

        <span>Bookify</span>

      </Link>


      {/* NAVIGATION LINKS */}

      <div className="navbar-links">

        <NavLink to="/" className="nav-link">
          Home
        </NavLink>

        <NavLink to="/explore" className="nav-link">
          Explore Books
        </NavLink>

        <NavLink to="/book-details" className="nav-link">
          Book Details
        </NavLink>

        {isLoggedIn && (

          <NavLink to="/my-library" className="nav-link">
            My Library
          </NavLink>

        )}

        {/* ADMIN DASHBOARD LINK */}

        {isLoggedIn && userRole === "admin" && (

          <NavLink to="/admin" className="nav-link">
            Admin Dashboard
          </NavLink>

        )}

      </div>


      {/* USER ACTIONS */}

      <div className="navbar-actions">

        {isLoggedIn ? (

          <button
            onClick={handleLogout}
            className="login-button"
          >
            Logout
          </button>

        ) : (

          <>

            <Link to="/login" className="login-button">
              Login
            </Link>

            <Link to="/signup" className="signup-button">
              Sign Up
            </Link>

          </>

        )}

      </div>

    </nav>

  );

}

export default NavBar;