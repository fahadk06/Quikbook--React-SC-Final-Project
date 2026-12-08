
import React, { useContext, useState, useEffect, useRef } from "react";
import downloadNote from "../utils/downloadNote";
import notecontext from "../context/notes/NotesContext";

const PrivateNotes = ({ showAlert }) => {
  const { host, getNotes } = useContext(notecontext);

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [vaultToken, setVaultToken] = useState("");
  const [privateNotes, setPrivateNotes] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [editingNote, setEditingNote] = useState(null);

  const sessionRef = useRef(0);

  // Lock the vault and clear sensitive data
  const lockVault = () => {
    sessionRef.current += 1;

    setVaultToken("");
    setPrivateNotes([]);
    setPassword("");
    setShowPassword(false);
    setEditingNote(null);
    setError("");
    setBusy(false);
  };

  // Automatically lock after five minutes
  useEffect(() => {
    if (!vaultToken) return;

    const timer = setTimeout(() => {
      lockVault();
      showAlert("Private Notes session expired", "warning");
    }, 5 * 60 * 1000);

    return () => clearTimeout(timer);

    // eslint-disable-next-line
  }, [vaultToken]);

  // Invalidate pending requests when leaving the vault
  useEffect(() => {
    return () => {
      sessionRef.current += 1;
    };
  }, []);

  // Unlock using the existing account password
  const unlockVault = async (e) => {
    e.preventDefault();

    if (!password || busy) return;

    const session = ++sessionRef.current;

    setBusy(true);
    setError("");

    try {
      const response = await fetch(
        `${host}/api/auth/unlockvault`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "auth-token": localStorage.getItem("token")
          },
          body: JSON.stringify({ password })
        }
      );

      const data = await response.json();

      if (session !== sessionRef.current) return;

      if (!response.ok || !data.vaultToken) {
        setError(data.error || "Unable to unlock Private Notes");
        return;
      }

      const notesResponse = await fetch(
        `${host}/api/notes/fetchprivatenotes`,
        {
          headers: {
            "auth-token": localStorage.getItem("token"),
            "vault-token": data.vaultToken
          },
          cache: "no-store"
        }
      );

      const notesData = await notesResponse.json();

      if (session !== sessionRef.current) return;

      if (!notesResponse.ok || !Array.isArray(notesData)) {
        setError("Unable to retrieve private notes");
        return;
      }

      setPrivateNotes(notesData);
      setVaultToken(data.vaultToken);

      showAlert("Private Notes unlocked", "success");

    } catch (error) {
      if (session === sessionRef.current) {
        setError("Unable to connect to the server");
      }
    } finally {
      if (session === sessionRef.current) {
        setPassword("");
        setBusy(false);
      }
    }
  };

  // Protected API requests
  const vaultRequest = async (path, method, data) => {
    const response = await fetch(
      `${host}/api/notes${path}`,
      {
        method,
        headers: {
          "Content-Type": "application/json",
          "auth-token": localStorage.getItem("token"),
          "vault-token": vaultToken
        },
        cache: "no-store",
        ...(data !== undefined && {
          body: JSON.stringify(data)
        })
      }
    );

    if (response.status === 401 || response.status === 403) {
      lockVault();

      showAlert(
        "Vault session expired. Please unlock again.",
        "warning"
      );

      return null;
    }

    const json = await response.json();

    if (!response.ok) {
      throw new Error(json.error || "Operation failed");
    }

    return json;
  };

  // Move a private note back to All Notes
  const unhideNote = async (id) => {
    if (busy) return;

    const confirmed = window.confirm(
      "Move this note back to your regular notes?"
    );

    if (!confirmed) return;

    const session = sessionRef.current;

    setBusy(true);

    try {
      const data = await vaultRequest(
        `/unhide/${id}`,
        "PUT"
      );

      if (data?.success) {
        if (session === sessionRef.current) {
          setPrivateNotes((previousNotes) =>
            previousNotes.filter((note) => note._id !== id)
          );
        }

        await getNotes();

        showAlert(
          "Note moved back to All Notes",
          "success"
        );
      }
    } catch (error) {
      showAlert(error.message, "danger");
    } finally {
      if (session === sessionRef.current) {
        setBusy(false);
      }
    }
  };

  // Update a private note
  const savePrivateNote = async (e) => {
    e.preventDefault();

    if (busy || !editingNote) return;

    const session = sessionRef.current;

    setBusy(true);

    try {
      const data = await vaultRequest(
        `/updateprivatenote/${editingNote._id}`,
        "PUT",
        {
          title: editingNote.title,
          description: editingNote.description,
          tag: editingNote.tag
        }
      );

      if (data?.note && session === sessionRef.current) {
        setPrivateNotes((previousNotes) =>
          previousNotes.map((note) =>
            note._id === data.note._id ? data.note : note
          )
        );

        setEditingNote(null);

        showAlert(
          "Private note updated successfully",
          "success"
        );
      }

    } catch (error) {
      showAlert(error.message, "danger");
    } finally {
      if (session === sessionRef.current) {
        setBusy(false);
      }
    }
  };

// Download an unlocked private note
const handlePrivateDownload = (note) => {

  if (!vaultToken || busy) return;

  try {
    downloadNote(note);

    showAlert(
      "Private note download started!",
      "success"
    );

  } catch (error) {
    console.error("Private note download error:", error);

    showAlert(
      "Unable to download private note.",
      "danger"
    );
  }
};

  // Locked vault interface
  if (!vaultToken) {
    return (
      <div className="qb-vault-container">
        <div className="qb-vault-card">

          <div className="qb-vault-icon">
            <i className="fas fa-lock"></i>
          </div>

          <h2>Private Notes</h2>

          <p>
            Enter your Quickbook account password
            to access your private notes.
          </p>

          <form onSubmit={unlockVault}>

            <div className="input-group mb-3">

              <input
                type={showPassword ? "text" : "password"}
                className="form-control"
                placeholder="Enter account password"
                aria-label="Account password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="btn btn-outline-secondary"
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                onClick={() => setShowPassword(!showPassword)}
              >
                <i
                  className={
                    showPassword
                      ? "fas fa-eye-slash"
                      : "fas fa-eye"
                  }
                ></i>
              </button>

            </div>

            {error && (
              <div className="alert alert-danger">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={busy || !password}
            >
              <i className="fas fa-unlock me-2"></i>

              {busy ? "Verifying..." : "Unlock Private Notes"}
            </button>

          </form>

          <small className="d-block mt-3 text-muted">
            <i className="fas fa-shield-alt me-2"></i>
            Password-protected access
          </small>

        </div>
      </div>
    );
  }

  // Unlocked vault interface
  return (
    <div className="qb-private-notes">

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">

        <div>
          <h3>
            <i className="fas fa-unlock me-2"></i>
            Private Vault
          </h3>

          <p className="text-muted mb-0">
            {privateNotes.length} private notes
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline-danger"
          onClick={lockVault}
        >
          <i className="fas fa-lock me-2"></i>
          Lock Vault
        </button>

      </div>

      <div className="alert alert-info">
        Your vault automatically locks after five minutes
        or when you leave this section.
      </div>

      {/* Edit private note */}
      {editingNote && (
        <div className="card note-card p-3 mb-4">

          <h4>Edit Private Note</h4>

          <form onSubmit={savePrivateNote}>

            <label className="form-label">Title</label>

            <input
              className="form-control mb-3"
              value={editingNote.title}
              minLength={3}
              required
              onChange={(e) =>
                setEditingNote({
                  ...editingNote,
                  title: e.target.value
                })
              }
            />

            <label className="form-label">Description</label>

            <textarea
              className="form-control mb-3"
              rows={5}
              minLength={5}
              required
              value={editingNote.description}
              onChange={(e) =>
                setEditingNote({
                  ...editingNote,
                  description: e.target.value
                })
              }
            />

            <label className="form-label">Tag</label>

            <input
              className="form-control mb-3"
              value={editingNote.tag || ""}
              onChange={(e) =>
                setEditingNote({
                  ...editingNote,
                  tag: e.target.value
                })
              }
            />

            <button
              type="submit"
              className="btn btn-primary me-2"
              disabled={busy}
            >
              Save Changes
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              disabled={busy}
              onClick={() => setEditingNote(null)}
            >
              Cancel
            </button>

          </form>

        </div>
      )}

      {/* Empty vault */}
      {privateNotes.length === 0 && (
        <div className="qb-empty-state">
          <i className="fas fa-lock"></i>
          <h5>No private notes yet</h5>
          <p>Hide a note to store it in your private vault.</p>
        </div>
      )}

      {/* Private note cards */}
      <div className="row">

        {privateNotes.map((note) => (
          <div
            className="col-sm-6 col-lg-4 mb-4"
            key={note._id}
          >

            <div className="card note-card h-100">

              <div className="card-body d-flex flex-column">

                <span className="qb-private-badge mb-2">
                  <i className="fas fa-lock me-1"></i>
                  Private
                </span>

                <h5>{note.title}</h5>

                <span className="note-tag mb-2">
                  {note.tag}
                </span>

                <p className="note-desc">
                  {note.description}
                </p>

                <div className="mt-auto pt-3 border-top">

                  <small className="text-muted">
                    {new Date(note.date).toLocaleDateString()}
                  </small>

                  <div className="d-flex flex-wrap gap-2 mt-3">

                    <button
                      className="btn btn-sm btn-outline-primary"
                      disabled={busy}
                      onClick={() => setEditingNote({ ...note })}
                    >
                      <i className="fas fa-edit me-1"></i>
                      Edit
                    </button>

                    <button
                      className="btn btn-sm btn-outline-success"
                      disabled={busy}
                      onClick={() => unhideNote(note._id)}
                    >
                      <i className="fas fa-unlock me-1"></i>
                      Unhide
                    </button>

                    <button
  type="button"
  className="btn btn-sm btn-outline-success"
  disabled={busy}
  title="Download private note as TXT"
  onClick={() => handlePrivateDownload(note)}
>
  <i className="fas fa-download me-1"></i>
  Download
</button>

                  </div>

                </div>

              </div>

            </div>

          </div>
        ))}

      </div>

    </div>
  );
};

export default PrivateNotes;
