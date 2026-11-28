const envFile = require("path").join(__dirname, ".env");
if (require("fs").existsSync(envFile)) process.loadEnvFile(envFile);

const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");


const authRoutes = require("./routes/auth");
const adminRoutes = require("./routes/admin");
const providerRoutes = require("./routes/provider");
const userRoutes = require("./routes/user");

const app = express();


const MONGO_URI = process.env.MONGO_URI;
if (!process.env.JWT_SECRET) {
  throw new Error("Set JWT_SECRET before starting the API.");
}
if (!MONGO_URI) {
  throw new Error("Set MONGO_URI to your development database before starting the API.");
}


app.use(bodyParser.json());



app.use((req, res, next) => {
  const allowedOrigin = process.env.CLIENT_ORIGIN || "http://localhost:3000";
  if (req.get("Origin") === allowedOrigin) {
    res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
    res.vary("Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.use("/auth", authRoutes);
app.use("/admin", adminRoutes);
app.use("/provider", providerRoutes);
app.use("/user", userRoutes);

app.use((error, req, res, next) => {
  const status = error.code === "LIMIT_FILE_SIZE" ? 413 : error.statusCode || 500;
  const message = status === 413
    ? "Choose a PDF no larger than 5 MB."
    : status >= 500 ? "Something went wrong on the server." : error.message;
  const data = error.data;

  res.status(status).json({
    message: message,
    data: data,
  });
});

mongoose
  .connect(MONGO_URI)
  .then((result) => {
    console.log("Connected to Database");
    const port = process.env.PORT || 8080;
    app.listen(port, () => console.log("HireNova API listening on port " + port))
      .once("error", async (error) => {
        if (error.code === "EADDRINUSE") {
          console.error("Port " + port + " is already in use. This copy of the API did not start.");
          console.error("If HireNova is already running, open http://localhost:3000/jobs.");
        } else {
          console.error("API startup failed:", error.message);
          process.exitCode = 1;
        }
        await mongoose.disconnect();
      });
  })
  .catch(() => {
    console.error("MongoDB connection failed. Check MONGO_URI and database availability.");
    process.exitCode = 1;
  });
