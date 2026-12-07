import React from "react";

const About = () => {
  return (
    <div className="container my-4">
      <h2>About QuickBook</h2>
      <p className="lead">
        QuickBook is a simple, private notebook for your thoughts, tasks and ideas.
        Write a note, tag it, and find it again whenever you need it.
      </p>

      <h4 className="mt-4">What you can do</h4>
      <ul>
        <li>Create notes with a title, description and tag to keep things organised</li>
        <li>Edit or delete a note at any time</li>
        <li>Sign up and log in so your notes stay yours alone</li>
        <li>Access your notes again whenever you log back in</li>
      </ul>

      <h4 className="mt-4">Your notes stay private</h4>
      <p>
        Every note is linked to your account. Passwords are hashed before they
        are stored, and each request is verified with a secure token, so other
        users can't see or change your notes.
      </p>

    </div>
  );
};

export default About;