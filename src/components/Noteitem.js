
import React, { useContext, useState } from "react";
import notecontext from "../context/notes/NotesContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import downloadNote from "../utils/downloadNote";

import {
  faTrashCan,
  faPenToSquare
} from "@fortawesome/free-regular-svg-icons";

import {
  faThumbtack,
  faArchive,
  faUndo,
  faLock,
  faDownload
} from "@fortawesome/free-solid-svg-icons";

const Noteitem = (props) => {
  const context = useContext(notecontext);

  const {
    deleteNote,
    pinNote,
    archiveNote,
    restoreNote,
    permanentDeleteNote,
    makePrivate
  } = context;

  const { note, updateNote, showAlert } = props;

  const [busy, setBusy] = useState(false);

  // Handle API operations and alerts
  const handleAction = async (action, message) => {
    if (busy) return;

    setBusy(true);

    try {
      const success = await action();

      if (success) {
        showAlert(message, "success");
      } else {
        console.error("Note operation returned false");

        showAlert(
          "Operation failed. Please try again.",
          "danger"
        );
      }
    } catch (error) {
      console.error("Note action failed:", error);

      showAlert(
        error.message || "Something went wrong.",
        "danger"
      );
    } finally {
      setBusy(false);
    }
  };

  // Handle Make Private operation
  const handleMakePrivate = () => {
    if (busy) return;

    if (typeof makePrivate !== "function") {
      console.error(
        "makePrivate is missing from NotesContext"
      );

      showAlert(
        "Privacy function is not available.",
        "danger"
      );

      return;
    }

    const confirmed = window.confirm(
      "Hide this note? You will need your account password to access it."
    );

    if (confirmed) {
      handleAction(
        () => makePrivate(note._id),
        "Note moved to Private Notes"
      );
    }
  };

  // Download note as TXT
const handleDownload = () => {
  try {
    downloadNote(note);

    showAlert(
      "Note download started!",
      "success"
    );

  } catch (error) {
    console.error("Note download error:", error);

    showAlert(
      "Unable to download note.",
      "danger"
    );
  }
};

  // Reusable action button
  const actionButton = (icon, title, color, onClick) => (
    <button
      type="button"
      className={`qb-note-action ${color}`}
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={busy}
    >
      <FontAwesomeIcon icon={icon} />
    </button>
  );

  return (
    <div className="col-sm-6 col-lg-4 mb-4">

      <div
        className={`card note-card h-100
          ${note.pinned && !note.archived && !note.trashed ? "pinned" : ""}
          ${note.archived ? "qb-archived-card" : ""}
          ${note.trashed ? "qb-trashed-card" : ""}
        `}
      >

        <div className="card-body d-flex flex-column">

          {/* Note title */}
          <div className="d-flex justify-content-between align-items-start">

            <h5 className="card-title mb-2">
              {note.title}
            </h5>

            {!note.archived && !note.trashed && (
              actionButton(
                faThumbtack,
                note.pinned ? "Unpin note" : "Pin note",
                note.pinned ? "text-primary" : "text-secondary",
                () =>
                  handleAction(
                    () => pinNote(note._id, !note.pinned),
                    note.pinned ? "Note unpinned" : "Note pinned"
                  )
              )
            )}

          </div>

          {/* Status badges */}
          {note.archived && !note.trashed && (
            <span className="qb-status qb-status-archived">
              <FontAwesomeIcon icon={faArchive} />
              Archived
            </span>
          )}

          {note.trashed && (
            <span className="qb-status qb-status-trashed">
              <FontAwesomeIcon icon={faTrashCan} />
              In Trash
            </span>
          )}

          {/* Note tag */}
          {note.tag && (
            <span className="note-tag mb-2">
              {note.tag}
            </span>
          )}

          {/* Note description */}
          <p className="card-text note-desc">
            {note.description}
          </p>

          {/* Note footer */}
          <div className="mt-auto pt-3 border-top">

            <small className="text-muted">
              {note.trashed && note.deletedAt
                ? `Deleted: ${new Date(note.deletedAt).toLocaleDateString()}`
                : new Date(note.date).toLocaleDateString()}
            </small>

            <div className="qb-note-actions mt-2">

              {/* Active note actions */}
              {!note.archived && !note.trashed && (
                <>
                  {actionButton(
                    faPenToSquare,
                    "Edit note",
                    "text-secondary",
                    () => updateNote(note)
                  )}

                  {actionButton(
                    faArchive,
                    "Archive note",
                    "text-warning",
                    () =>
                      handleAction(
                        () => archiveNote(note._id, true),
                        "Note archived successfully"
                      )
                  )}

                  {actionButton(
                    faTrashCan,
                    "Move to Trash",
                    "text-danger",
                    () =>
                      handleAction(
                        () => deleteNote(note._id),
                        "Note moved to Trash"
                      )
                  )}
                </>
              )}

              {/* Archived note actions */}
              {note.archived && !note.trashed && (
                <>
                  {actionButton(
                    faUndo,
                    "Unarchive note",
                    "text-success",
                    () =>
                      handleAction(
                        () => archiveNote(note._id, false),
                        "Note unarchived successfully"
                      )
                  )}

                  {actionButton(
                    faPenToSquare,
                    "Edit note",
                    "text-secondary",
                    () => updateNote(note)
                  )}

                  {actionButton(
                    faTrashCan,
                    "Move to Trash",
                    "text-danger",
                    () =>
                      handleAction(
                        () => deleteNote(note._id),
                        "Note moved to Trash"
                      )
                  )}
                </>
              )}

              {/* Make Private action */}
              {!note.trashed && !note.isPrivate && (
                actionButton(
                  faLock,
                  "Make Private",
                  "text-primary",
                  handleMakePrivate
                )
              )}

              {/* Download note as TXT */}
{!note.trashed && !note.isPrivate && (
  actionButton(
    faDownload,
    "Download as TXT",
    "text-success",
    handleDownload
  )
)}

              {/* Trashed note actions */}
              {note.trashed && (
                <>
                  {actionButton(
                    faUndo,
                    "Restore note",
                    "text-success",
                    () =>
                      handleAction(
                        () => restoreNote(note._id),
                        "Note restored successfully"
                      )
                  )}

                  {actionButton(
                    faTrashCan,
                    "Permanently delete note",
                    "text-danger",
                    () => {
                      const confirmed = window.confirm(
                        "Are you sure you want to permanently delete this note? This action cannot be undone."
                      );

                      if (confirmed) {
                        handleAction(
                          () => permanentDeleteNote(note._id),
                          "Note permanently deleted"
                        );
                      }
                    }
                  )}
                </>
              )}

            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default Noteitem;
