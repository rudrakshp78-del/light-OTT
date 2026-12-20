const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");
const dns = require("dns");

dotenv.config();

if (!process.env.VERCEL) {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

const authRoute = require("./routes/auth");
const userRoute = require("./routes/users");
const movieRoute = require("./routes/movies");
const listRoute = require("./routes/lists");

let connectPromise = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (!connectPromise) {
    connectPromise = mongoose
      .connect(process.env.MONGO_URL, {
        serverSelectionTimeoutMS: 8000,
      })
      .then((m) => {
        console.log("MongoDB Connected Successfully!");
        return m;
      })
      .catch((err) => {
        connectPromise = null;
        console.error("MongoDB connection error:", err);
        throw err;
      });
  }
  return connectPromise;
}

const app = express();
app.disable("x-powered-by");

app.use(cors());
app.use(express.json());

// Ensure MongoDB connection is ready for serverless cold starts
app.use(async (req, res, next) => {
  if (req.path === "/api/health" || req.path === "/") {
    return next();
  }
  try {
    await connectDB();
    return next();
  } catch (err) {
    return res.status(503).json("Database unavailable. Please try again.");
  }
});

app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/movies", movieRoute);
app.use("/api/lists", listRoute);

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/", (req, res) => {
  res.send("Light OTT Backend is running successfully!");
});

if (require.main === module) {
  connectDB().catch(() => {});
  const PORT = process.env.PORT || 8800;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
