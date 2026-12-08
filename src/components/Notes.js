
import React, {
  useContext,
  useEffect,
  useRef,
  useState
} from "react";

import { useNavigate } from "react-router-dom";
import notecontext from "../context/notes/NotesContext";
import Noteitem from "./Noteitem";
import AddNote from "./AddNote";
import SearchBar from "./SearchBar";

const Notes = (props) => {
  const context = useContext(notecontext);
  const navigate = useNavigate();

  const { notes, getNotes, editNote } = context;

  const [searchTerm, setSearchTerm] = useState("");
  const [saving, setSaving] = useState(false);

  const view = props.view || "all";

  useEffect(() => {
    if (localStorage.getItem("token")) {
      getNotes();
    } else {
      navigate("/login");
    }
    // eslint-disable-next-line
  }, []);

  // Clear search when switching sidebar sections
  useEffect(() => {
    setSearchTerm("");
  }, [view]);

  const ref = useRef(null);
  const refClose = useRef(null);

  const [note, setNote] = useState({
    id: "",
    etitle: "",
    edescription: "",
    etag: ""
  });

  // Open edit modal
  const updateNote = (currentNote) => {
    setNote({
      id: currentNote._id,
      etitle: currentNote.title,
      edescription: currentNote.description,
      etag: currentNote.tag || ""
    });

    ref.current.click();
  };

  // Save edited note
  const handleClick = async () => {
    setSaving(true);

    try {
      const success = await editNote(
        note.id,
        note.etitle,
        note.edescription,
        note.etag
      );

      if (success) {
        refClose.current.click();

        props.showAlert(
          "Note updated successfully",
          "success"
        );
      } else {
        props.showAlert(
          "Unable to update note",
          "danger"
        );
      }
    } catch (error) {
      props.showAlert(
        "Something went wrong",
        "danger"
      );
    } finally {
      setSaving(false);
    }
  };

  const onChange = (e) => {
    setNote({
      ...note,
      [e.target.name]: e.target.value
    });
  };

  // Search and sidebar filtering
  const query = searchTerm.trim().toLowerCase();

  const filteredNotes = notes.filter((n) => {
  if (n.isPrivate) return false;
    const matchesSearch =
      (n.title || "").toLowerCase().includes(query) ||
      (n.description || "").toLowerCase().includes(query) ||
      (n.tag || "").toLowerCase().includes(query);

    let matchesView = false;

    switch (view) {
      case "archive":
        matchesView = n.archived && !n.trashed;
        break;

      case "trash":
        matchesView = n.trashed === true;
        break;

      case "pinned":
        matchesView =
          n.pinned && !n.archived && !n.trashed;
        break;

      default:
        matchesView = !n.archived && !n.trashed;
    }

    return matchesSearch && matchesView;
  });

  // Separate pinned and normal notes
  const pinnedNotes = filteredNotes.filter(
    (n) => n.pinned && !n.archived && !n.trashed
  );

  const otherNotes = filteredNotes.filter(
    (n) => !n.pinned || n.archived || n.trashed
  );

  // Dynamic section headings
  const headings = {
    dashboard: "Your Notes",
    all: "Your Notes",
    pinned: "Your Pinned Notes",
    archive: "Archived Notes",
    trash: "Trash"
  };

  // Empty state messages
  const emptyStates = {
    dashboard: {
      icon: "fas fa-sticky-note",
      title: "No notes yet",
      description: "Create your first note to get started."
    },

    all: {
      icon: "fas fa-sticky-note",
      title: "No notes yet",
      description: "Create your first note to get started."
    },

    pinned: {
      icon: "fas fa-thumbtack",
      title: "No pinned notes yet",
      description: "Pin your important notes to find them here."
    },

    archive: {
      icon: "fas fa-archive",
      title: "No archived notes",
      description: "Notes you archive will appear here."
    },

    trash: {
      icon: "fas fa-trash-alt",
      title: "Your Trash is empty",
      description: "Deleted notes will appear here."
    }
  };

  const emptyState = emptyStates[view] || emptyStates.all;

  return (
    <>

      {/* Add Note only on active note screens */}
      {(view === "dashboard" || view === "all") && (
        <AddNote showAlert={props.showAlert} />
      )}

      {/* Hidden modal trigger */}
      <button
        ref={ref}
        type="button"
        className="btn btn-primary d-none"
        data-bs-toggle="modal"
        data-bs-target="#exampleModal"
      >
        Open Edit Modal
      </button>

      {/* Edit Note Modal */}
      <div
        className="modal fade"
        id="exampleModal"
        tabIndex="-1"
        aria-labelledby="exampleModalLabel"
        aria-hidden="true"
      >

        <div className="modal-dialog">

          <div className="modal-content">

            <div className="modal-header">

              <h1
                className="modal-title fs-5"
                id="exampleModalLabel"
              >
                Edit Note
              </h1>

              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>

            </div>

            <div className="modal-body">

              <form>

                <div className="mb-3">

                  <label htmlFor="etitle" className="form-label">
                    Title
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    id="etitle"
                    name="etitle"
                    value={note.etitle}
                    onChange={onChange}
                    minLength={3}
                    required
                  />

                </div>

                <div className="mb-3">

                  <label
                    htmlFor="edescription"
                    className="form-label"
                  >
                    Description
                  </label>

                  <textarea
                    className="form-control"
                    id="edescription"
                    name="edescription"
                    value={note.edescription}
                    onChange={onChange}
                    rows={4}
                    minLength={5}
                    required
                  />

                </div>

                <div className="mb-3">

                  <label htmlFor="etag" className="form-label">
                    Tag
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    id="etag"
                    name="etag"
                    value={note.etag}
                    onChange={onChange}
                  />

                </div>

              </form>

            </div>

            <div className="modal-footer">

              <button
                ref={refClose}
                type="button"
                className="btn btn-secondary"
                data-bs-dismiss="modal"
              >
                Close
              </button>

              <button
                disabled={
                  saving ||
                  note.etitle.trim().length < 3 ||
                  note.edescription.trim().length < 5
                }
                onClick={handleClick}
                type="button"
                className="btn btn-primary"
              >
                {saving ? "Saving..." : "Update Note"}
              </button>

            </div>

          </div>

        </div>

      </div>

      {/* Notes section */}
      <div className="my-3">

        <h2>{headings[view] || "Your Notes"}</h2>

        {/* Archive information */}
        {view === "archive" && (
          <div className="qb-section-info qb-archive-info">
            <i className="fas fa-info-circle me-2"></i>
            Archived notes are hidden from your active
            workspace. You can unarchive them at any time.
          </div>
        )}

        {/* Trash information */}
        {view === "trash" && (
          <div className="qb-section-info qb-trash-info">
            <i className="fas fa-exclamation-circle me-2"></i>
            Notes in Trash can be restored or permanently
            deleted. Permanent deletion cannot be undone.
          </div>
        )}

        <SearchBar
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />

        {/* Empty state */}
        {filteredNotes.length === 0 && (
          <div className="qb-empty-state">

            <i
              className={
                query ? "fas fa-search" : emptyState.icon
              }
            ></i>

            <h5>
              {query
                ? "No matching notes"
                : emptyState.title}
            </h5>

            <p>
              {query
                ? "Try searching with a different keyword."
                : emptyState.description}
            </p>

          </div>
        )}

        {/* Pinned notes */}
        {pinnedNotes.length > 0 && (
          <>

            {view !== "pinned" && (
              <h5 className="mt-3">Pinned</h5>
            )}

            <div className="row">

              {pinnedNotes.map((n) => (
                <Noteitem
                  key={n._id}
                  updateNote={updateNote}
                  showAlert={props.showAlert}
                  note={n}
                />
              ))}

            </div>

          </>
        )}

        {/* Other notes */}
        {otherNotes.length > 0 && (
          <>

            {pinnedNotes.length > 0 && (
              <h5 className="mt-3">Others</h5>
            )}

            <div className="row">

              {otherNotes.map((n) => (
                <Noteitem
                  key={n._id}
                  updateNote={updateNote}
                  showAlert={props.showAlert}
                  note={n}
                />
              ))}

            </div>

          </>
        )}

      </div>

    </>
  );
};

export default Notes;
