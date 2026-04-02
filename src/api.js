import axios from "axios";

const API = axios.create({
  baseURL: "https://hydrolog-water-backend.vercel.app/api",
  withCredentials: true // refresh token cookies ke liye IMPORTANT
});

export default API;