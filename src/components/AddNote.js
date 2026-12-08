
import React, {
  useContext,
  useState,
  useRef
} from "react";

import notecontext from "../context/notes/NotesContext";

const AddNote = () => {

  const context = useContext(notecontext);
  const { addNote } = context;

  const [note, setNote] = useState({
    title: "",
    description: "",
    tag: ""
  });

  const [importedFile, setImportedFile] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [busy, setBusy] = useState(false);

  const fileInputRef = useRef(null);

  // Display feedback messages
  const displayMessage = (text, type) => {
    setMessage(text);
    setMessageType(type);
  };

  // Save note to MongoDB
  const handleClick = async (e) => {
    e.preventDefault();

    if (busy) return;

    setBusy(true);
    setMessage("");

    try {
      const success = await addNote(
        note.title,
        note.description,
        note.tag || "General"
      );

      if (success) {
        setNote({
          title: "",
          description: "",
          tag: ""
        });

        setImportedFile("");

        displayMessage(
          "Note added successfully!",
          "success"
        );
      } else {
        displayMessage(
          "Unable to save note. Please try again.",
          "danger"
        );
      }

    } catch (error) {
      displayMessage(
        "Something went wrong while saving the note.",
        "danger"
      );
    } finally {
      setBusy(false);
    }
  };

  // Handle normal input changes
  const onChange = (e) => {
    setNote((previousNote) => ({
      ...previousNote,
      [e.target.name]: e.target.value
    }));
  };

  // Open the file selection window
  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  // Import a TXT file
  const handleFileImport = async (e) => {

    const file = e.target.files?.[0];

    // Allow the same file to be selected again
    e.target.value = "";

    if (!file || busy) return;

    setMessage("");

    // Validate file extension
    if (!file.name.toLowerCase().endsWith(".txt")) {
      displayMessage(
        "Only TXT files are supported.",
        "danger"
      );

      return;
    }

    // Maximum file size: 50 KB
    const maxFileSize = 50 * 1024;

    if (file.size > maxFileSize) {
      displayMessage(
        "File is too large. Maximum size is 50 KB.",
        "danger"
      );

      return;
    }

    // Prevent accidental replacement of existing content
    if (note.title || note.description || note.tag) {
      const confirmed = window.confirm(
        "Importing this file will replace the current note content. Continue?"
      );

      if (!confirmed) return;
    }

    setBusy(true);

    try {

      // Read the text file
      const content = await file.text();

      // Reject empty files
      if (!content.trim()) {
        displayMessage(
          "The selected TXT file is empty.",
          "danger"
        );

        return;
      }

      // Extract title from filename
      let fileTitle = file.name
        .replace(/\.txt$/i, "")
        .trim();

      // Ensure minimum title length
      if (fileTitle.length < 5) {
        fileTitle = `Note - ${fileTitle}`;
      }

      // Populate the note form
      setNote({
        title: fileTitle,
        description: content,
        tag: "Imported"
      });

      setImportedFile(file.name);

      displayMessage(
        "TXT file imported successfully. Review and save your note.",
        "success"
      );

    } catch (error) {

      console.error("TXT import error:", error);

      displayMessage(
        "Unable to read the selected file.",
        "danger"
      );

    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container my-3 qb-add-note-form">

      {/* Heading and Import button */}
      <div className="qb-add-note-header">

        <h3 className="mb-0">
          Add a Note
        </h3>

        <button
          type="button"
          className="btn btn-outline-primary qb-import-button"
          onClick={openFilePicker}
          disabled={busy}
        >
          <i className="fas fa-file-import me-2"></i>
          Import TXT
        </button>

      </div>

      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        accept=".txt,text/plain"
        onChange={handleFileImport}
        style={{ display: "none" }}
        disabled={busy}
      />

      {/* Imported file information */}
      {importedFile && (
        <div className="qb-imported-file">

          <i className="fas fa-file-alt"></i>

          <div>
            <strong>{importedFile}</strong>

            <small>
              Imported text file
            </small>
          </div>

          <i className="fas fa-check-circle text-success ms-auto"></i>

        </div>
      )}

      {/* Success and error messages */}
      {message && (
        <div
          className={`alert alert-${messageType} mt-3`}
          role="alert"
        >
          {message}
        </div>
      )}

      {/* Add Note form */}
      <form onSubmit={handleClick}>

        <div className="mb-3">

          <label
            htmlFor="title"
            className="form-label"
          >
            Title
          </label>

          <input
            type="text"
            className="form-control"
            id="title"
            name="title"
            placeholder="Enter note title"
            value={note.title}
            onChange={onChange}
            minLength={5}
            disabled={busy}
            required
          />

        </div>

        <div className="mb-3">

          <label
            htmlFor="description"
            className="form-label"
          >
            Description
          </label>

          <textarea
            className="form-control qb-note-textarea"
            id="description"
            name="description"
            placeholder="Write your note or import a TXT file..."
            value={note.description}
            onChange={onChange}
            rows={4}
            minLength={5}
            disabled={busy}
            required
          />

        </div>

        <div className="mb-3">

          <label
            htmlFor="tag"
            className="form-label"
          >
            Tag
          </label>

          <input
            type="text"
            className="form-control"
            id="tag"
            name="tag"
            placeholder="Enter a tag (optional)"
            value={note.tag}
            onChange={onChange}
            disabled={busy}
          />

        </div>

        <button
          disabled={
            busy ||
            note.title.trim().length < 5 ||
            note.description.trim().length < 5
          }
          type="submit"
          className="btn btn-primary"
        >

          <i className="fas fa-plus me-2"></i>

          {busy ? "Processing..." : "Add Note"}

        </button>

      </form>

    </div>
  );
};

export default AddNote;
