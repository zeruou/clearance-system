require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.get("/api/health", (req, res) => res.json({ message: "API is running" }));
app.use("/api", require("./routes"));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Server error: " + err.message });
});
app.listen(process.env.PORT || 5000, () => console.log("Server running on port " + (process.env.PORT || 5000)));
