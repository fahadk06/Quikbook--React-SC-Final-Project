import React from "react";

const SearchBar = ({ searchTerm, setSearchTerm }) => {
  return (
    <div className="input-group my-3">
      <input
        type="text"
        className="form-control"
        placeholder="Search notes by title, description or tag"
        aria-label="Search notes"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      {searchTerm && (
        <button
          className="btn btn-outline-secondary"
          type="button"
          onClick={() => setSearchTerm("")}
        >
          Clear
        </button>
      )}
    </div>
  );
};

export default SearchBar;