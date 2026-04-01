import { useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";
import "./Register.css";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: ""
  });

const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const res = await API.post("/auth/register", form);

    console.log("RESPONSE:", res.data);

    if (res.data?.accesstoken) {
      localStorage.setItem("token", res.data.accesstoken);
    }

    alert(res.data?.message || "Registered successfully");
    navigate("/dashboard");

  } catch (err) {
    console.log("ERROR:", err);
    alert(err.response?.data?.message || "Something went wrong");
  }
};

  return (
    <form className="register-container" onSubmit={handleSubmit}>
      <h2>Register</h2>

      <input
        type="text"
        placeholder="Username"
        value={form.username}
        onChange={(e) =>
          setForm({ ...form, username: e.target.value })
        }
      />

      <input
        type="email"
        placeholder="Email"
        value={form.email}
        onChange={(e) =>
          setForm({ ...form, email: e.target.value })
        }
      />

      <input
        type="password"
        placeholder="Password"
        value={form.password}
        onChange={(e) =>
          setForm({ ...form, password: e.target.value })
        }
      />

      <button type="submit">Register</button>
    </form>
  );
}