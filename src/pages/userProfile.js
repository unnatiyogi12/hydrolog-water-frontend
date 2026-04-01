import { useEffect, useState } from "react";
import API from "../api";
import "./Profile.css";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [age, setAge] = useState("");

  const token = localStorage.getItem("token");

  // fetch user
  useEffect(() => {
    API.get("/auth/get-me", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        setUser(res.data.user);
        setAge(res.data.user.age || "");
      });
  }, []);

  // update profile
  const handleUpdate = async () => {
    try {
      const res = await API.put(
        "/auth/update-profile",
        { age },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      alert("Profile updated ✅");

    } catch (err) {
      alert("Error updating profile");
    }
  };

  return (
    <div className="profile">
      <div className="profile-card">

        <h2>👤 Profile</h2>

        <p><b>Username:</b> {user?.username}</p>
        <p><b>Email:</b> {user?.email}</p>

        <input
          type="number"
          placeholder="Update age"
          value={age}
          onChange={(e) => setAge(e.target.value)}
        />

        <button onClick={handleUpdate}>
          Update Profile
        </button>

      </div>
    </div>
  );
}