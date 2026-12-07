import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Login = (props) => {
  const [crediantials, setCrediantials] = useState({ email: "", password: "" });
  let navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const response = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: crediantials.email, password: crediantials.password })
    });
    const json = await response.json();

    if (json.success) {
      localStorage.setItem('token', json.authToken);
      navigate("/");
      props.showAlert("Logged in successfully", "success");
    } else {
      props.showAlert(json.error || (json.errors && json.errors[0].msg) || "Something went wrong", "danger");
    }
  }

  const onChange = (e) => {
    setCrediantials({ ...crediantials, [e.target.name]: e.target.value })
  }

  return (
    <div className="container mt-3">
      <h2 className="mb-3">Login to continue to QuickBook</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="email">Email address</label>
          <input type="email" className="form-control" value={crediantials.email} onChange={onChange} id="email" name="email" aria-describedby="emailHelp" required />
          <small id="emailHelp" className="form-text text-muted">We'll never share your email with anyone else.</small>
        </div>
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input type="password" className="form-control" value={crediantials.password} onChange={onChange} name="password" id="password" required />
        </div>
        <button type="submit" className="btn btn-primary">Submit</button>
      </form>
    </div>
  );
};

export default Login;