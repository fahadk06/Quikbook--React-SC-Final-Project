import React from 'react'
import { Link, useLocation } from 'react-router-dom'
 
function Navbar({ darkMode, toggleDarkMode }) {
  let location = useLocation();

  return (
      <nav className="navbar navbar-expand-lg navbar-dark sticky-top shadow-sm" style={{ backgroundColor: "#000000" }}>
        <div className="container-fluid">
          {/* <a className="navbar-brand" href="#">Navbar</a> */}
          <Link className="navbar-brand" to="/">Quickbook</Link>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarSupportedContent">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item">
                {/* <a className="nav-link active" aria-current="page" href="#">Home</a> */}
                <Link className={`nav-link ${location.pathname === "/"? "active": "" }`} aria-current="page" to="/">Home</Link>
              </li>
              <li className="nav-item">
                {/* <a className="nav-link" href="#">Link</a> */}
                <Link className={`nav-link ${location.pathname === "/about"? "active": "" }`} to="/about">About</Link>
              </li>
            </ul>
            {/* Global Dark Mode Toggle */}
<button
  type="button"
  className="qb-navbar-theme-toggle me-3"
  onClick={toggleDarkMode}
  title={darkMode ? "Enable Light Mode" : "Enable Dark Mode"}
  aria-label={darkMode ? "Enable Light Mode" : "Enable Dark Mode"}
  aria-pressed={darkMode}
>
  <i className={darkMode ? "fas fa-sun" : "fas fa-moon"}></i>
  <span className="ms-2">
    {darkMode ? "Light Mode" : "Dark Mode"}
  </span>
</button>
            {!localStorage.getItem('token')?<form className="d-flex" role="search">
              <Link className="btn btn-primary mx-1" to="/login" role="button">Login</Link>
              <Link className="btn btn-primary mx-1" to="/signup" role="button">SignUp</Link>
              </form>:
              //button to logout implemeted gto remove the token from local storage and reload the page
              <button className="btn btn-primary" onClick={()=>{
              localStorage.removeItem('token');
              window.location.reload();
            }}>Logout</button>}
          </div>
        </div>
      </nav>
  )
}

export default Navbar
