import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import googleAuthRoute from "./api/auth/google.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// 🔑 connect google auth route
app.use("/api/auth/google", googleAuthRoute);

app.listen(5000, () => {
  console.log("🚀 Server running on port 5000");
});
