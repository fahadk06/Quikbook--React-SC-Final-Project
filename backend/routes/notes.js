
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Note = require("../models/Note");
const { body, validationResult } = require("express-validator");
const fetchUser = require("../middleware/fetchUser");
const fetchVault = require("../middleware/fetchVault");

// Validate note ID
router.param("id", (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      error: "Invalid note ID"
    });
  }

  next();
});

// Route 1: Fetch all notes
router.get("/fetchallnotes", fetchUser, async (req, res) => {
  try {
    const notes = await Note.find({
      user: req.user.id,
      isPrivate: { $ne: true }
    });

    res.json(notes);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Internal server error"
    });
  }
});

// Route 2: Add a new note
router.post(
  "/addnotes",
  fetchUser,
  [
    body("title", "Enter a valid title")
      .isString()
      .isLength({ min: 3 }),

    body("description", "Description must be at least 5 characters")
      .isString()
      .isLength({ min: 5 }),

    body("tag").optional().isString()
  ],

  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({
          errors: errors.array()
        });
      }

      const { title, description, tag } = req.body;

      const note = new Note({
        title,
        description,
        tag,
        user: req.user.id
      });

      const savedNote = await note.save();

      res.json(savedNote);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        error: "Internal server error"
      });
    }
  }
);

// Route 3: Edit or pin a note
router.put(
  "/updatenote/:id",
  fetchUser,
  [
    body("title").optional().isString().isLength({ min: 3 }),
    body("description").optional().isString().isLength({ min: 5 }),
    body("tag").optional().isString()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({
          errors: errors.array()
        });
      }

      const { title, description, tag, pinned } = req.body;

      const newNote = {};

      if (typeof title === "string") {
        newNote.title = title;
      }

      if (typeof description === "string") {
        newNote.description = description;
      }

      if (typeof tag === "string") {
        newNote.tag = tag;
      }

      if (typeof pinned === "boolean") {
        newNote.pinned = pinned;
      }

      const note = await Note.findOneAndUpdate(
        {
          _id: req.params.id,
          user: req.user.id,
          isPrivate: { $ne: true },
          trashed: { $ne: true }
        },
        {
          $set: newNote
        },
        {
          new: true,
          runValidators: true
        }
      );

      if (!note) {
        return res.status(404).json({
          error: "Note not found or unavailable"
        });
      }

      res.json({ note });

    } catch (error) {
      console.error(error);
      res.status(500).json({
        error: "Internal server error"
      });
    }
  }
);

// Route 4: Move a note to Trash
router.delete("/deletenote/:id", fetchUser, async (req, res) => {
  try {
    const note = await Note.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id,
        isPrivate: { $ne: true },
        trashed: { $ne: true }
      },
      {
        $set: {
          trashed: true,
          archived: false,
          pinned: false,
          deletedAt: new Date()
        }
      },
      {
        new: true
      }
    );

    if (!note) {
      return res.status(404).json({
        error: "Note not found or already in Trash"
      });
    }

    res.json({
      Success: "Note moved to Trash",
      note
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Internal server error"
    });
  }
});

// Route 5: Archive or unarchive a note
router.put("/archivenote/:id", fetchUser, async (req, res) => {
  try {
    const { archived } = req.body;

    if (typeof archived !== "boolean") {
      return res.status(400).json({
        error: "Archived must be true or false"
      });
    }

    const updates = {
      archived
    };

    if (archived) {
      updates.pinned = false;
    }

    const note = await Note.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id,
        isPrivate: { $ne: true },
        trashed: { $ne: true }
      },
      {
        $set: updates
      },
      {
        new: true
      }
    );

    if (!note) {
      return res.status(404).json({
        error: "Note not found or unavailable"
      });
    }

    res.json({
      Success: archived
        ? "Note archived successfully"
        : "Note unarchived successfully",
      note
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Internal server error"
    });
  }
});

// Route 6: Restore a note from Trash
router.put("/restorenote/:id", fetchUser, async (req, res) => {
  try {
    const note = await Note.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id,
        isPrivate: { $ne: true },
        trashed: true
      },
      {
        $set: {
          trashed: false,
          archived: false,
          deletedAt: null
        }
      },
      {
        new: true
      }
    );

    if (!note) {
      return res.status(404).json({
        error: "Note not found in Trash"
      });
    }

    res.json({
      Success: "Note restored successfully",
      note
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Internal server error"
    });
  }
});

// Route 7: Permanently delete a note
router.delete("/permanentdelete/:id", fetchUser, async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
      isPrivate: { $ne: true },
      trashed: true
    });

    if (!note) {
      return res.status(404).json({
        error: "Only notes in Trash can be permanently deleted"
      });
    }

    res.json({
      Success: "Note permanently deleted",
      note
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Internal server error"
    });
  }
});


// Route 8: Make a note private
router.put("/makeprivate/:id", fetchUser, async (req, res) => {
  try {
    const note = await Note.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id,
        isPrivate: { $ne: true },
        trashed: { $ne: true }
      },
      {
        $set: {
          isPrivate: true,
          pinned: false,
          archived: false
        }
      },
      {
        new: true
      }
    );

    if (!note) {
      return res.status(404).json({
        error: "Note not found or already private"
      });
    }

    res.json({
      success: true,
      message: "Note moved to Private Notes successfully"
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Internal server error"
    });
  }
});


// Route 9: Fetch private notes
router.get(
  "/fetchprivatenotes",
  fetchUser,
  fetchVault,
  async (req, res) => {
    try {
      const notes = await Note.find({
        user: req.user.id,
        isPrivate: true,
        trashed: { $ne: true }
      }).sort({ date: -1 });

      res.json(notes);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        error: "Internal server error"
      });
    }
  }
);


// Route 10: Unhide a private note
router.put(
  "/unhide/:id",
  fetchUser,
  fetchVault,
  async (req, res) => {
    try {
      const note = await Note.findOneAndUpdate(
        {
          _id: req.params.id,
          user: req.user.id,
          isPrivate: true,
          trashed: { $ne: true }
        },
        {
          $set: {
            isPrivate: false
          }
        },
        {
          new: true
        }
      );

      if (!note) {
        return res.status(404).json({
          error: "Private note not found"
        });
      }

      res.json({
        success: true,
        message: "Note moved back to All Notes",
        note
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({
        error: "Internal server error"
      });
    }
  }
);


// Route 11: Edit a private note
router.put(
  "/updateprivatenote/:id",
  fetchUser,
  fetchVault,
  [
    body("title").optional().isString().isLength({ min: 3 }),
    body("description").optional().isString().isLength({ min: 5 }),
    body("tag").optional().isString()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({
          errors: errors.array()
        });
      }

      const { title, description, tag } = req.body;

      const updates = {};

      if (typeof title === "string") {
        updates.title = title;
      }

      if (typeof description === "string") {
        updates.description = description;
      }

      if (typeof tag === "string") {
        updates.tag = tag;
      }

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({
          error: "No valid fields provided"
        });
      }

      const note = await Note.findOneAndUpdate(
        {
          _id: req.params.id,
          user: req.user.id,
          isPrivate: true,
          trashed: { $ne: true }
        },
        {
          $set: updates
        },
        {
          new: true,
          runValidators: true
        }
      );

      if (!note) {
        return res.status(404).json({
          error: "Private note not found"
        });
      }

      res.json({
        success: true,
        message: "Private note updated successfully",
        note
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({
        error: "Internal server error"
      });
    }
  }
);


module.exports = router;
