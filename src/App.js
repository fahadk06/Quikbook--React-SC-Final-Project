import "./App.css";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import About from "./components/About";
import Signup from "./components/Signup";
import Login from "./components/Login";
import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import NotesState from "./context/NoteState";
import Alert from "./components/Alert";

function App() {
  // Global Dark Mode
const [darkMode, setDarkMode] = useState(() => {
  return localStorage.getItem("quickbook-theme") === "dark";
});

useEffect(() => {
  document.body.classList.toggle("qb-dark-mode", darkMode);

  localStorage.setItem(
    "quickbook-theme",
    darkMode ? "dark" : "light"
  );
}, [darkMode]);

const toggleDarkMode = () => {
  setDarkMode((previousMode) => !previousMode);
};
  const  [alert, setAlert] = useState(null);
  const showAlert = (message, type) => {
    setAlert({
      msg: message,
      type: type
    })
    setTimeout(() => {
      setAlert(null);
    }, 1500);
  }
  return (
    <>
      <NotesState>
        <Router>
          <Navbar
  darkMode={darkMode}
  toggleDarkMode={toggleDarkMode}
/>
          <Alert alert={alert} />
          <div className="container">
            <Routes>
              <Route
  exact
  path="/"
  element={
    <Home
      showAlert={showAlert}
      darkMode={darkMode}
      toggleDarkMode={toggleDarkMode}
    />
  }
/>
              <Route exact path="/about" element={<About />} />
              <Route exact path="/login" element={<Login showAlert={showAlert} />} />
              <Route exact path="/signup" element={<Signup showAlert={showAlert} />} />
            </Routes>
          </div>
        </Router>
      </NotesState>
    </>
  );
}

export default App;
