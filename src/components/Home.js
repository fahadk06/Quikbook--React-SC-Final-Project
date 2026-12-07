
import React from 'react';
import { Link } from 'react-router-dom';
import Dashboard from './Dashboard';

const Home = (props) => {
  const { showAlert, darkMode, toggleDarkMode } = props;
  const isLoggedIn = !!localStorage.getItem('token');

  return (
    <div className="home-page">

      {isLoggedIn ? (
      <Dashboard
  showAlert={showAlert}
  darkMode={darkMode}
  toggleDarkMode={toggleDarkMode}
/>
      ) : (
        <>
          {/* Hero Section */}
          <div className="container text-center py-5">

            <span className="badge bg-primary mb-3 p-2">
              YOUR PERSONAL DIGITAL NOTEBOOK
            </span>

            <h1 className="display-3 fw-bold">
              Your Thoughts. Your Notes.
              <span className="text-primary"> One Place.</span>
            </h1>

            <p className="lead text-muted mt-3">
              Welcome to Quickbook – your personal space to capture ideas,
              organize thoughts and manage your notes with ease.
            </p>

            <div className="mt-4">
              <Link to="/signup" className="btn btn-primary btn-lg mx-2">
                Get Started
              </Link>

              <Link to="/login" className="btn btn-outline-dark btn-lg mx-2">
                Login
              </Link>
            </div>

          </div>

          {/* Features Section */}
          <div className="container pb-5">
            <div className="row g-4 text-center">

              <div className="col-md-4">
                <div className="card shadow-sm border-0 h-100 p-4">
                  <h1>☁️</h1>
                  <h4 className="fw-bold">Cloud Storage</h4>
                  <p className="text-muted">
                    Access your notes whenever and wherever you need them.
                  </p>
                </div>
              </div>

              <div className="col-md-4">
                <div className="card shadow-sm border-0 h-100 p-4">
                  <h1>📝</h1>
                  <h4 className="fw-bold">Easy Management</h4>
                  <p className="text-muted">
                    Create, edit and organize all your notes in one place.
                  </p>
                </div>
              </div>

              <div className="col-md-4">
                <div className="card shadow-sm border-0 h-100 p-4">
                  <h1>🔒</h1>
                  <h4 className="fw-bold">Private Notes</h4>
                  <p className="text-muted">
                    Keep your personal notes protected with your account.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Bottom Section */}
          <div className="container text-center py-4 mb-4">
            <h2 className="fw-bold">
              Start organizing your thoughts today.
            </h2>
            <p className="text-muted">
              A better way to manage your everyday ideas.
            </p>
            <Link to="/signup" className="btn btn-primary btn-lg">
              Create Your Free Account
            </Link>
          </div>
        </>
      )}

    </div>
  );
};

export default Home;
