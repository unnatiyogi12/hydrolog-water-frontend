import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "../firebase";
import API from "../api";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });

  // 1. Google Login Handler
  const handleGoogleLogin = async () => {
    console.log("Attempting Google Login...");
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      console.log("Firebase User:", user);

      // Backend API Call
      const res = await API.post("/auth/google", {
        email: user.email,
        username: user.displayName
      });

      localStorage.setItem("token", res.data.token);
      alert("Login Successful! 🚀");
      navigate("/dashboard");
    } catch (err) {
      console.error("Auth Error:", err);
      // Popup block hone par alert
      if (err.code === 'auth/popup-blocked') {
        alert("Please allow popups in your browser settings!");
      } else {
        alert("Google Login Failed: " + err.message);
      }
    }
  };

  // 2. Email/Password Login Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/auth/login", form);
      localStorage.setItem("token", res.data.accesstoken);
      navigate("/dashboard");
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <h2>swarna</h2>

        <form onSubmit={handleSubmit} className="login-form">
          <input
            type="email"
            placeholder="Email Address"
            required
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            type="password"
            placeholder="Password"
            required
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button type="submit" className="login-btn">Login</button>
        </form>

        <div className="separator">
          <hr /> <span>OR</span> <hr />
        </div>

        <button
          type="button"
          className="google-btn"
          onClick={() => {
          alert("CLICK WORKING");   // 🔥 test
          handleGoogleLogin();}}
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/action/google.svg" alt="G" width="20" />
          Continue with Google
        </button>
      </div>
    </div>
  );
}