if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const express = require("express");
const path = require("path");
const cors = require("cors");
const dotenv = require("dotenv");
const session = require("express-session");
const flash = require("connect-flash");
dotenv.config();
const connectDB = require("./config/db");
const methodOverride = require('method-override');


const studentRoutes = require("./routes/studentRoutes");
const wardenRoutes = require("./routes/wardenRoutes");
const coordinatorRoutes = require("./routes/coordinatorRoutes");
const adminRoutes = require("./routes/adminRoutes");
const passTypeRoutes = require('./routes/passTypeRoutes');
const passRoutes = require('./routes/passRoutes');
const hostelBlockRoutes = require('./routes/hostelBlockRoutes');
const divisionRoutes = require('./routes/divisionRoutes');
const app = express();
connectDB();

app.use(express.json()); // For parsing application/json
app.use(express.urlencoded({ extended: true })); // For parsing application/x-www-form-urlencoded
app.use(express.static(path.join(__dirname, "public")));
app.use(session({ secret: "secret", resave: false, saveUninitialized: true }));
app.use(flash());

app.use(methodOverride('_method'));

// Set EJS
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Flash messages
app.use((req, res, next) => {
  res.locals.messages = req.flash();
  next();
});

app.get("/home", (req, res) => {
  res.render("home/home.ejs");
});

app.get("/", (req, res) => {
  res.send("Hi Welcome");
});

app.get("/login", (req, res) => {
  res.render("home/login.ejs");
});

app.use("/student", studentRoutes);
app.use("/warden", wardenRoutes);
app.use("/coordinator", coordinatorRoutes);
app.use("/admin", adminRoutes);
app.use('/hostel-blocks', hostelBlockRoutes);
app.use('/division', divisionRoutes);

app.use('/passType',passTypeRoutes);

app.use('/pass',passRoutes)

module.exports = app;
