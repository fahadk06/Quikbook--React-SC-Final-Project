
import React, { useContext, useState } from "react";
import notecontext from "../context/notes/NotesContext";
import Notes from "./Notes";
import "./Dashboard.css";

const Dashboard = ({
  showAlert,
  darkMode,
  toggleDarkMode
}) => {
  const { notes } = useContext(notecontext);

  const [activeView, setActiveView] = useState("dashboard");
  // Dark Mode preference


  // Calculate dynamic statistics
  const activeNotes = notes.filter(
    (note) => !note.archived && !note.trashed
  );

  const totalNotes = activeNotes.length;

  const pinnedNotes = activeNotes.filter(
    (note) => note.pinned
  ).length;

  const archivedNotes = notes.filter(
    (note) => note.archived && !note.trashed
  ).length;

  const trashedNotes = notes.filter(
    (note) => note.trashed
  ).length;

  // Sidebar navigation
  const menuItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: "fas fa-th-large"
    },
    {
      id: "all",
      label: "All Notes",
      icon: "fas fa-sticky-note",
      count: totalNotes
    },
    {
      id: "pinned",
      label: "Pinned Notes",
      icon: "fas fa-thumbtack",
      count: pinnedNotes
    },
    {
      id: "archive",
      label: "Archive",
      icon: "fas fa-archive",
      count: archivedNotes
    },
    {
      id: "trash",
      label: "Trash",
      icon: "fas fa-trash-alt",
      count: trashedNotes
    }
  ];

  // Statistics cards
  const statistics = [
    {
      label: "Active Notes",
      count: totalNotes,
      icon: "fas fa-sticky-note",
      color: "qb-icon-blue",
      view: "all"
    },
    {
      label: "Pinned Notes",
      count: pinnedNotes,
      icon: "fas fa-thumbtack",
      color: "qb-icon-orange",
      view: "pinned"
    },
    {
      label: "Archived Notes",
      count: archivedNotes,
      icon: "fas fa-archive",
      color: "qb-icon-green",
      view: "archive"
    },
    {
      label: "Trash",
      count: trashedNotes,
      icon: "fas fa-trash-alt",
      color: "qb-icon-red",
      view: "trash"
    }
  ];

  const pageDetails = {
    all: {
      title: "All Notes",
      description: "Manage and organize all your active notes."
    },

    pinned: {
      title: "Pinned Notes",
      description: "Quick access to your important notes."
    },

    archive: {
      title: "Archive",
      description: "Manage notes stored away from your workspace."
    },

    trash: {
      title: "Trash",
      description: "Restore or permanently delete your removed notes."
    }
  };

  return (
    <div className="qb-dashboard">

      {/* Sidebar */}
      <aside className="qb-sidebar">

        <div className="qb-sidebar-brand">
          <i className="fas fa-book-open"></i>
          <span>Workspace</span>
        </div>

        <p className="qb-sidebar-label">MENU</p>

        {menuItems.map((item) => (

          <button
            key={item.id}
            type="button"
            className={`qb-sidebar-link ${
              activeView === item.id ? "active" : ""
            }`}
            onClick={() => setActiveView(item.id)}
          >

            <i className={item.icon}></i>

            {item.label}

            {item.count !== undefined && (
              <span className="qb-count">
                {item.count}
              </span>
            )}

          </button>

        ))}

        <hr />

        <p className="qb-sidebar-label">
          PREFERENCES
        </p>

       <button
  type="button"
  className="qb-sidebar-link qb-theme-button"
  onClick={toggleDarkMode}
  aria-pressed={darkMode}
>
  <i className={darkMode ? "fas fa-sun" : "fas fa-moon"}></i>

  <span>
    {darkMode ? "Light Mode" : "Dark Mode"}
  </span>

  <span className={`qb-theme-switch ${darkMode ? "enabled" : ""}`}>
    <span className="qb-theme-switch-knob"></span>
  </span>
</button>

        <button
          className="qb-sidebar-link"
          disabled
        >
          <i className="fas fa-user-circle"></i>
          My Profile
          <small>Soon</small>
        </button>

        <div className="qb-sidebar-footer">
          <strong>Quickbook</strong>
          <p>Your personal digital notebook.</p>
        </div>

      </aside>

      {/* Main dashboard */}
      <main className="qb-dashboard-main">

        {activeView === "dashboard" && (
          <>

            {/* Welcome banner */}
            <div className="qb-welcome-banner">

              <div>

                <span className="qb-welcome-label">
                  YOUR PERSONAL WORKSPACE
                </span>

                <h1>Welcome to Quickbook!</h1>

                <p>
                  Capture your ideas, organize your thoughts
                  and stay productive.
                </p>

                <button
                  className="btn btn-light"
                  onClick={() => {
                    document
                      .getElementById("qb-notes-section")
                      ?.scrollIntoView({
                        behavior: "smooth"
                      });
                  }}
                >

                  <i className="fas fa-plus me-2"></i>

                  Manage Notes

                </button>

              </div>

              <i className="fas fa-book-open qb-welcome-icon"></i>

            </div>

            {/* Dynamic statistics */}
            <div className="qb-stats-grid">

              {statistics.map((stat) => (

                <button
                  key={stat.view}
                  type="button"
                  className="qb-stat-card"
                  onClick={() => setActiveView(stat.view)}
                >

                  <div className={`qb-stat-icon ${stat.color}`}>

                    <i className={stat.icon}></i>

                  </div>

                  <div>

                    <p>{stat.label}</p>

                    <h2>{stat.count}</h2>

                  </div>

                </button>

              ))}

            </div>

          </>
        )}

        {/* Dynamic page heading */}
        {activeView !== "dashboard" && (
          <div className="qb-page-heading">

            <h2>{pageDetails[activeView].title}</h2>

            <p>{pageDetails[activeView].description}</p>

          </div>
        )}

        {/* Notes component */}
        <section
          id="qb-notes-section"
          className="qb-notes-section"
        >

          <Notes
            showAlert={showAlert}
            view={activeView}
          />

        </section>

      </main>

    </div>
  );
};

export default Dashboard;
