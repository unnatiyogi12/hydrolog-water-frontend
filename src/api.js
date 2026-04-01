import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true // refresh token cookies ke liye IMPORTANT
});

export default API;