import { useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";
import "./Login.css";
import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "../firebase";

export default function Login() {

  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const googleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);

      const user = result.user;

      console.log("Google User:", user);

      // backend ko bhejna (IMPORTANT)
      const res = await API.post("/auth/google", {
        email: user.email,
        username: user.displayName
      });

      // token save
      localStorage.setItem("token", res.data.token);

      alert("Login successful 🚀");

      navigate("/dashboard");

    } catch (err) {
      console.log(err);
      alert("Google login failed");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post("/auth/login", {
        email: form.email,
        password: form.password
      });
      console.log("LOGIN RESPONSE:", res.data);
      localStorage.setItem("token", res.data.accesstoken);

      navigate("/dashboard");

    } catch (err) {
      console.log("ERROR:", err);
      alert(err.response?.data?.message || "Login failed");
    }
  };
  return (
    <form className="login-container" onSubmit={handleSubmit}>
      <h2>Login</h2>

      <input
        type="email"
        placeholder="Email"
        onChange={(e) =>
          setForm({ ...form, email: e.target.value })
        }
      />

      <input
        type="password"
        placeholder="Password"
        onChange={(e) =>
          setForm({ ...form, password: e.target.value })
        }
      />

      <button type="submit">Login</button>
      <button onClick={googleLogin} className="google-btn">
        🔵 Continue with Google
      </button>
    </form>
  );
}