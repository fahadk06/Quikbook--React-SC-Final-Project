
import "./App.css";

import Navbar from "./components/Navbar";
import Home from "./components/Home";
import About from "./components/About";
import Signup from "./components/Signup";
import Login from "./components/Login";
import Alert from "./components/Alert";

import React, {
  useState,
  useEffect,
  useRef,
  useCallback
} from "react";

import {
  BrowserRouter as Router,
  Routes,
  Route
} from "react-router-dom";

import NotesState from "./context/NoteState";

function App() {

  // Global Dark Mode
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("quickbook-theme") === "dark";
  });

  useEffect(() => {
    document.body.classList.toggle(
      "qb-dark-mode",
      darkMode
    );

    localStorage.setItem(
      "quickbook-theme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode((previousMode) => !previousMode);
  };

  // Global alert state
  const [alert, setAlert] = useState(null);

  const alertTimer = useRef(null);

  // Display alerts safely
  const showAlert = useCallback((message, type) => {

    // Clear any previous alert timeout
    if (alertTimer.current) {
      clearTimeout(alertTimer.current);
    }

    setAlert({
      msg: message,
      type: type
    });

    alertTimer.current = setTimeout(() => {
      setAlert(null);
      alertTimer.current = null;
    }, 2500);

  }, []);

  // Clean up timeout when App unmounts
  useEffect(() => {
    return () => {
      if (alertTimer.current) {
        clearTimeout(alertTimer.current);
      }
    };
  }, []);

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
                path="/"
                element={
                  <Home
                    showAlert={showAlert}
                    darkMode={darkMode}
                    toggleDarkMode={toggleDarkMode}
                  />
                }
              />

              <Route
                path="/about"
                element={<About />}
              />

              <Route
                path="/login"
                element={
                  <Login showAlert={showAlert} />
                }
              />

              <Route
                path="/signup"
                element={
                  <Signup showAlert={showAlert} />
                }
              />

            </Routes>

          </div>

        </Router>

      </NotesState>
    </>
  );
}

export default App;
