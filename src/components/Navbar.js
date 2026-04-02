
import "./Navbar.css";
import { useNavigate } from "react-router-dom"; // Ye line add karein
import { useState } from "react";
const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    
      // 1. User ka data clear karein
      localStorage.clear(); // ya specific keys: localStorage.removeItem("user");

      // 2. Auth page par jump karein
      // Note: Yahan wahi path likhein jo App.js mein Auth component ke liye hai
      navigate("/");

      // 3. Mobile menu close karein (agar open ho)
      setIsOpen(false);
   
  };

  return (
    <nav className="navbar">
      <div className="logo-section">
        <span className="logo-icon">💧</span>
        <span>HydroLog</span>
      </div>

      {/* 🍔 Hamburger Icon (Only visible on Mobile) */}
      <div className={`hamburger ${isOpen ? "active" : ""}`} onClick={() => setIsOpen(!isOpen)}>
        <span className="bar"></span>
        <span className="bar"></span>
        <span className="bar"></span>
      </div>

      {/* 🔗 Nav Links */}
      <ul className={`nav-links ${isOpen ? "open" : ""}`}>
        <li><button onClick={() => navigate("/dashboard")}>Dashboard</button></li>
        <li><button onClick={() => navigate("/profile")} className="profile-btn">Profile</button></li>
        <li><button onClick={handleLogout} className="logout-btn">Logout</button></li>
      </ul>
    </nav>
  );
};
export default Navbar;