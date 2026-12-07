import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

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
    <div className="auth-wrapper">
      <div className="qb-card auth-card p-4">
        <h3 className="mb-1">Welcome back</h3>
        <p className="text-muted mb-4">Log in to see your notes</p>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">Email address</label>
            <input type="email" className="form-control" value={crediantials.email} onChange={onChange} id="email" name="email" required />
          </div>
          <div className="mb-3">
            <label htmlFor="password" className="form-label">Password</label>
            <input type="password" className="form-control" value={crediantials.password} onChange={onChange} id="password" name="password" required />
          </div>
          <button type="submit" className="btn btn-primary w-100">Log in</button>
        </form>
        <p className="text-center text-muted mt-3 mb-0">
          New to QuickBook? <Link to="/signup">Create an account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;