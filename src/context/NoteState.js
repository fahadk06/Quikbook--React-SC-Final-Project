
import NotesContext from "./notes/NotesContext";
import { useState } from "react";

const NoteState = (props) => {
  const host =
    process.env.REACT_APP_API_URL || "http://localhost:5000";

  const [notes, setNotes] = useState([]);

  // Common API request function
  const request = async (path, method, data) => {
    try {
      const response = await fetch(`${host}/api/notes${path}`, {
        method,
        headers: {
          "Content-Type": "application/json",
          "auth-token": localStorage.getItem("token")
        },
        ...(data !== undefined && {
          body: JSON.stringify(data)
        })
      });

      const json = await response.json();

      if (!response.ok) {
        console.error(
          json.error || json.errors || "Request failed"
        );

        return null;
      }

      return json;

    } catch (error) {
      console.error("Quickbook API error:", error);
      return null;
    }
  };

  // Update a note in the local state
  const updateLocalNote = (updatedNote) => {
    setNotes((previousNotes) =>
      previousNotes.map((note) =>
        note._id === updatedNote._id
          ? updatedNote
          : note
      )
    );
  };

  // Get all regular notes
  const getNotes = async () => {
    const json = await request("/fetchallnotes", "GET");

    if (Array.isArray(json)) {
      setNotes(
        json.filter((note) => !note.isPrivate)
      );

      return true;
    }

    return false;
  };

  // Add a note
  const addNote = async (title, description, tag) => {
    const note = await request("/addnotes", "POST", {
      title,
      description,
      tag
    });

    if (note) {
      setNotes((previousNotes) => [
        ...previousNotes,
        note
      ]);

      return true;
    }

    return false;
  };

  // Move a note to Trash
  const deleteNote = async (id) => {
    const json = await request(
      `/deletenote/${id}`,
      "DELETE"
    );

    if (json?.note) {
      updateLocalNote(json.note);
      return true;
    }

    return false;
  };

  // Edit a note
  const editNote = async (id, title, description, tag) => {
    const json = await request(
      `/updatenote/${id}`,
      "PUT",
      {
        title,
        description,
        tag
      }
    );

    if (json?.note) {
      updateLocalNote(json.note);
      return true;
    }

    return false;
  };

  // Pin or unpin a note
  const pinNote = async (id, pinned) => {
    const json = await request(
      `/updatenote/${id}`,
      "PUT",
      { pinned }
    );

    if (json?.note) {
      updateLocalNote(json.note);
      return true;
    }

    return false;
  };

  // Archive or unarchive a note
  const archiveNote = async (id, archived = true) => {
    const json = await request(
      `/archivenote/${id}`,
      "PUT",
      { archived }
    );

    if (json?.note) {
      updateLocalNote(json.note);
      return true;
    }

    return false;
  };

  // Restore a note from Trash
  const restoreNote = async (id) => {
    const json = await request(
      `/restorenote/${id}`,
      "PUT"
    );

    if (json?.note) {
      updateLocalNote(json.note);
      return true;
    }

    return false;
  };

  // Permanently delete a note
  const permanentDeleteNote = async (id) => {
    const json = await request(
      `/permanentdelete/${id}`,
      "DELETE"
    );

    if (json) {
      setNotes((previousNotes) =>
        previousNotes.filter((note) => note._id !== id)
      );

      return true;
    }

    return false;
  };

  // Move a regular note into Private Notes
  const makePrivate = async (id) => {
    const json = await request(
      `/makeprivate/${id}`,
      "PUT"
    );

    if (json?.success) {
      setNotes((previousNotes) =>
        previousNotes.filter((note) => note._id !== id)
      );

      return true;
    }

    return false;
  };

  // Single Context Provider
  return (
    <NotesContext.Provider
      value={{
        notes,
        addNote,
        deleteNote,
        editNote,
        getNotes,
        pinNote,
        archiveNote,
        restoreNote,
        permanentDeleteNote,
        makePrivate,
        host
      }}
    >
      {props.children}
    </NotesContext.Provider>
  );
};

export default NoteState;
