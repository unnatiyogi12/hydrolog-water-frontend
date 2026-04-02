import { useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";
import "./Auth.css";
// --- 1. Firebase Imports Add Karein ---
import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "../firebase";

export default function Auth() {
    const [isLogin, setIsLogin] = useState(true);
    const [form, setForm] = useState({
        username: "",
        email: "",
        password: ""
    });

    const navigate = useNavigate();

    // --- 2. Google Login Function Add Karein ---
    const handleGoogleLogin = async () => {
        console.log("Google Button Clicked inside Auth.js!");
        try {
            const result = await signInWithPopup(auth, provider);
            const user = result.user;

            const res = await API.post("/auth/google", {
                email: user.email,
                username: user.displayName
            });

            localStorage.setItem("token", res.data.token);
            alert("Login successful 🚀");
            navigate("/dashboard");
        } catch (err) {
            console.error(err);
            alert("Google login failed: " + err.message);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const url = isLogin ? "/auth/login" : "/auth/register";
            const res = await API.post(url, form);
            // Check karein ki backend se token "token" aa raha hai ya "accesstoken"
            localStorage.setItem("token", res.data.accesstoken || res.data.token);
            navigate("/dashboard");
        } catch (err) {
            alert(err.response?.data?.message || "Error");
        }
    };

    return (
        <div className="auth-page-wrapper">
            <div className="auth-toggle-container">
                <button
                    className={isLogin ? "toggle-btn active" : "toggle-btn"}
                    onClick={() => setIsLogin(true)}
                >
                    Login
                </button>
                <button
                    className={!isLogin ? "toggle-btn active" : "toggle-btn"}
                    onClick={() => setIsLogin(false)}
                >
                    Register
                </button>
            </div>

            <div className={isLogin ? "login-container" : "register-container"}>
                <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <h2>{isLogin ? "Login" : "Register"}</h2>

                    {!isLogin && (
                        <input
                            type="text"
                            placeholder="Username"
                            value={form.username}
                            onChange={(e) => setForm({ ...form, username: e.target.value })}
                            required
                        />
                    )}

                    <input
                        type="email"
                        placeholder="Email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        required
                    />

                    <button type="submit" className="main-auth-btn">
                        {isLogin ? "Sign In" : "Create Account"}
                    </button>

                    {isLogin && (
                        /* --- 3. onClick={handleGoogleLogin} Yahan Lagayein --- */
                        <button 
                            type="button" 
                            className="google-btn" 
                            onClick={handleGoogleLogin} 
                            style={{ cursor: 'pointer', zIndex: 10 }}
                        >
                            <svg width="20" height="20" viewBox="0 0 48 48">
                                <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.64,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"></path>
                                <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"></path>
                                <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"></path>
                                <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"></path>
                            </svg>
                            Continue with Google
                        </button>
                    )}
                </form>
            </div>
        </div>
    );
}