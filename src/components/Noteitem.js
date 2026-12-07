import React, { useContext } from 'react'
import notecontext from "../context/notes/NotesContext"
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTrashCan, faPenToSquare } from '@fortawesome/free-regular-svg-icons'

const Noteitem = (props) => {
  const context = useContext(notecontext);
  const { deleteNote } = context;
  const { note, updateNote } = props;
  return (
    <div className="col-md-3">
        <div className="card my-3">
            <div className="card-body">
                <h5 className="card-title">{note.title}</h5>
                <p className="card-text">{note.description}</p>
                <FontAwesomeIcon icon={faTrashCan} className="mx-2" onClick={() => { deleteNote(note._id);     props.showAlert("Note deleted successfully", "success"); }} />
                <FontAwesomeIcon icon={faPenToSquare} className="mx-2" onClick={() => { updateNote(note) }} />
            </div>
        </div>
    </div>
  )
}

export default Noteitem