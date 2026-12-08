
// Download a note as a TXT file

const downloadNote = (note) => {

  if (!note) {
    throw new Error("No note available to download.");
  }

  // Format the note content
  const content = [
    "QUICKBOOK",
    "========================================",
    "",
    `Title: ${note.title || "Untitled Note"}`,
    `Tag: ${note.tag || "General"}`,
    `Created: ${
      note.date
        ? new Date(note.date).toLocaleDateString()
        : "Not available"
    }`,
    "",
    "Description:",
    "----------------------------------------",
    note.description || "",
    "",
    "========================================",
    "Exported from Quickbook"
  ].join("\n");

 // Remove invalid filename and control characters
const safeTitle = Array.from(
  note.title || "Untitled Note"
)
  .map((character) =>
    character.charCodeAt(0) < 32 ? "_" : character
  )
  .join("")
  .replace(/[<>:"/\\|?*]/g, "_")
  .trim()
  .slice(0, 100)
  .replace(/[. ]+$/g, "");

  // Generate a safe filename
  const fileName = `Quickbook - ${safeTitle || "Note"}.txt`;

  // Create the text file
  const blob = new Blob([content], {
    type: "text/plain;charset=utf-8"
  });

  // Generate temporary download URL
  const url = URL.createObjectURL(blob);

  // Create a temporary download link
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;

  document.body.appendChild(link);

  try {
    // Start the download
    link.click();
  } finally {
    // Clean up temporary resources
    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }
};

export default downloadNote;
