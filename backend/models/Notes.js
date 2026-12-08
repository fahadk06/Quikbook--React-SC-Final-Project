
const mongoose = require("mongoose");
const { Schema } = mongoose;

const NotesSchema = new Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user"
  },

  title: {
    type: String,
    required: true
  },

  description: {
    type: String,
    required: true
  },

  tag: {
    type: String,
    default: "General"
  },

  pinned: {
    type: Boolean,
    default: false
  },

  // Archive functionality
  archived: {
    type: Boolean,
    default: false
  },

  // Trash functionality
  trashed: {
    type: Boolean,
    default: false
  },

  // Private Notes functionality
  isPrivate: {
    type: Boolean,
    default: false
  },

  // Date when the note was moved to Trash
  deletedAt: {
    type: Date,
    default: null
  },

  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("notes", NotesSchema);
