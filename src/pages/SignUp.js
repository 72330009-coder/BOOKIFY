import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/SignUp.css";

function SignUp() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Sign Up | BOOKIFY";
  }, []);

  // REGISTER USER USING BACKEND
  async function handleSignUp(e) {

    e.preventDefault();

    if (
      name.trim() === "" ||
      email.trim() === "" ||
      password === ""
    ) {
      alert("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      alert("Password must contain at least 6 characters.");
      return;
    }

    try {

      setLoading(true);

      const response = await fetch(
        "https://bookify-production-84f2fda4.up.railway.app/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Account registration failed!"
        );
      }

      alert("Account created successfully! Please login.");

      // CLEAR FORM
      setName("");
      setEmail("");
      setPassword("");

      // GO TO LOGIN PAGE
      navigate("/login");

    } catch (error) {

      alert(error.message);

    } finally {

      setLoading(false);

    }

  }

  return (

    <div className="signup-page">

      <div className="signup-card">

        <div className="signup-icon">📖</div>

        <h1>Create Account</h1>

        <p className="signup-description">
          Join BOOKIFY and start your reading journey.
        </p>

        <form onSubmit={handleSignUp}>

          <label>Full Name</label>

          <input
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />


          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />


          <label>Password</label>

          <input
            type="password"
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />


          <button
            type="submit"
            className="signup-submit"
            disabled={loading}
          >

            {loading ? "Creating Account..." : "Sign Up"}

          </button>

        </form>


        <p className="signup-switch">
          Already have an account?
          <Link to="/login"> Login</Link>
        </p>

      </div>

    </div>

  );

}

export default SignUp;