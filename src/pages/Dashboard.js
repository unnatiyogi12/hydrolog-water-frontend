import API from "../api";
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

const urlBase64ToUint8Array = (base64String) => {
  const padding = "=".repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map(char => char.charCodeAt(0)));
};
export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [water, setWater] = useState(0);
  const [age, setAge] = useState(localStorage.getItem("age") || "");
  const [ageInput, setAgeInput] = useState("");
  const [activity, setActivity] = useState("normal");
  const [goal, setGoal] = useState(8);

  const [weeklyData, setWeeklyData] = useState([]);
  const [streak, setStreak] = useState(0);
  const [leaders, setLeaders] = useState([]);

  const [goalReached, setGoalReached] = useState(false);
  // 1. Pehle state ko update karein (Initial value 0)



  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  // 🎯 Goal calculation
  const calculateGoal = (age, activity) => {
    let base = 8;

    if (age < 18) base = 6;
    else if (age > 40) base = 7;

    if (activity === "active") base += 2;
    if (activity === "heavy") base += 3;

    return base;
  };


  // getting user age from localStorage and saving it whenever it changes
  useEffect(() => {
    if (age) {
      localStorage.setItem("age", age);
    }
  }, [age]);

  // 👤 Fetch user
  useEffect(() => {
    API.get("/auth/get-me", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setUser(res.data.user))
      .catch(() => navigate("/login"));
  }, [token, navigate]);

  // 💧 Fetch today's water
  useEffect(() => {
    API.get("/water/today", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setWater(res.data.total))
      .catch(err => console.log(err));
  }, [token]);

  // 🎯 Update goal
  useEffect(() => {
    if (age > 0) {
      const newGoal = calculateGoal(age, activity);
      setGoal(newGoal);
    }
  }, [age, activity]);

  // 2. Streak fetch karne ke liye useEffect add karein
  useEffect(() => {
    API.get("/water/streak", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setStreak(res.data.streak))
      .catch(err => console.log("Streak error:", err));
  }, [token, water]); // 'water' dependency isliye taaki glass add karte hi streak update ho sake

  // 📅 Daily reset
  useEffect(() => {
    const today = new Date().toDateString();
    const lastDate = localStorage.getItem("lastDate");

    if (lastDate !== today) {
      setWater(0);
      localStorage.setItem("lastDate", today);
    }
  }, []);

  // 🔔 Notification permission
  useEffect(() => {
    if (Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, []);

  const increaseGoalSmartly = useCallback(() => {
    setGoal(prev => prev + 2);
  }, []);

  // 🎉 Goal achieved
  useEffect(() => {
    if (water >= goal && water !== 0 && !goalReached) {
      new Notification("🎉 Goal Completed!", {
        body: "Great job! Stay hydrated 💧"
      });

      setGoalReached(true);
    }
  }, [water, goal, goalReached, increaseGoalSmartly]);

  // 🔁 Reset goal trigger
  useEffect(() => {
    if (water < goal) {
      setGoalReached(false);
    }
  }, [water, goal]);

  // 🔔 Reminder
  useEffect(() => {
    if (Notification.permission !== "granted") return;

    const interval = setInterval(() => {
      if (water < goal) {
        new Notification("💧 Time to drink water!", {
          body: "Stay hydrated 🚰"
        });
      }
    }, 30 * 60 * 1000);

    return () => clearInterval(interval);
  }, [water, goal]);

  // weekly graph
  useEffect(() => {
    API.get("/water/weekly", {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => setWeeklyData(res.data.data));
  }, [token]);


  // leaderboard
  useEffect(() => {
    API.get("/water/leaderboard", {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => setLeaders(res.data.topUsers));
  }, [token]);


  useEffect(() => {
    const subscribeUser = async () => {
      try {
        const registration = await navigator.serviceWorker.ready;

        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(
            "BHVkPj-GC_nSG7_uMXkX9QROUGLhEZ7tSkidI-sAug0fsMLOhzRj6nN_khRHPJ3aTFDh9kSze5CxUuFZD8lHKTU"
          )
        });

        // backend ko bhejo
        await API.post("/push/subscribe", subscription);

        console.log("Subscribed:", subscription);

      } catch (err) {
        console.log("Subscription error:", err);
      }
    };

    subscribeUser();
  }, []);

  // ➕ Add glass

  const addGlass = async () => {
    try {
      const res = await API.post(
        "/water/add",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setWater(res.data.total);

    } catch (err) {
      console.log(err);
      alert("Error adding water");
    }
  };


  // 📊 Progress %
  const percentage = Math.min((water / goal) * 100, 100);

  // 🎨 Progress color
  const getProgressColor = () => {
    if (percentage < 50) return "#ff4d4d";
    if (percentage < 100) return "#ffa500";
    return "#00ff88";
  };

  return (
    <div className="dashboard">

      <h2>Welcome {user?.username || ""} 👋</h2>


      <div className="grid-container">

        {/* 💧 MAIN CARD */}
        <div className="card main-card">

          {/* INPUT */}
          <div className="input-section">

            {/* 🔥 AGE INPUT ONLY FIRST TIME */}
            {!age ? (
              <div className="age-input-box">
                <input
                  type="number"
                  placeholder="Enter your age"
                  value={ageInput}
                  onChange={(e) => setAgeInput(e.target.value)}
                />

                <button
                  onClick={() => {
                    if (!ageInput) return;

                    setAge(ageInput);
                    localStorage.setItem("age", ageInput);
                  }}
                >
                  Save
                </button>
              </div>
            ) : (
              <p className="age-display">Age: {age} 👤</p>
            )}
            <button
              className="profile-btn"
              onClick={() => navigate("/profile")}
            >
              👤 Profile
            </button>
            {/* 🔥 ACTIVITY ALWAYS ASK */}
            <select
              value={activity}
              onChange={(e) => setActivity(e.target.value)}
            >
              <option value="normal">Normal</option>
              <option value="active">Active</option>
              <option value="heavy">Heavy Exercise</option>
            </select>
          </div>

          <h3>💧 Water Tracker</h3>

          {/* 📊 TEXT */}
          <p>
            {water} glasses consumed <br />
            Goal: {goal} glasses
          </p>

          {/* 📈 PROGRESS */}
          <div className="progress-container">
            <div
              className="progress-bar"
              style={{
                width: `${percentage}%`,
                background: getProgressColor()
              }}
            ></div>
          </div>

          {/* 🎯 STATUS */}
          <p className="status">
            {water >= goal
              ? "🎉 Goal Achieved!"
              : `${goal - water} glasses remaining`}
          </p>

          {/* 🔘 BUTTONS */}
          <div className="btn-group">
            <button onClick={addGlass}>+ Add Glass</button>

          </div>

          {/* 🔥 OPTIONAL: CHANGE AGE */}

          {age && (
            <button className="button"
              onClick={() => {
                setAge("");
                setAgeInput("");
                localStorage.removeItem("age");
              }}
            >
              Change Age
            </button>
          )}

        </div>

        {/* 🔥 STREAK */}
        <div className="card small-card">
          <h3>🔥 Streak</h3>
          <p>{streak} Days</p>
        </div>

        {/* 📊 WEEKLY GRAPH */}
        <div className="card chart-card">
          <h3>📊 Weekly Progress</h3>

          <ResponsiveContainer width="100%" height={250}>
            <LineChart
              data={weeklyData}
              margin={{ top: 10, right: 20, left: 10, bottom: 10 }}
            >
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />

              <Line
                type="monotone"
                dataKey="amount"
                stroke="#00e5ff"
                strokeWidth={3}
                dot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* 🏆 LEADERBOARD */}
        <div className="card small-card">
          <h3>🏆 Leaderboard</h3>

          {leaders.length === 0 ? (
            <p>No data</p>
          ) : (
            leaders.map((u, i) => (
              <p key={i}>
                #{i + 1} - {u.total} 💧
              </p>
            ))
          )}
        </div>

      </div>
    </div>
  );
}