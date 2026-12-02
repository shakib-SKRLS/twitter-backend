require("dotenv").config();
const express = require("express");
const connectDB = require("./config/database");
const passport = require("passport");

const passportAuth = require("./config/jwt-middleware");


const app = express();
const port = process.env.PORT || 3000;
const routes = require("./routes/index");
const bodyParser = require("body-parser");
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(passport.initialize());
passportAuth(passport);
app.use('/api', routes);

// JSON 404 for unknown routes (instead of Express's default HTML page).
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    error: 'Route not found'
  });
});

// Global error handler — any error that reaches here becomes JSON, never HTML.
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  const message = status === 500 ? 'Internal server error' : err.message;
  res.status(status).json({
    success: false,
    message,
    error: message
  });
});

// Connect to MongoDB first, then start listening — the server is only
// up when the database is actually reachable.
async function start() {
  await connectDB();
  console.log("Database connected");
  app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
  });
}

start();

module.exports = app;
