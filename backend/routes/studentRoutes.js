const express = require("express");
const Student = require("../models/Student");
const router = express.Router();
const PassType = require("../models/PassType");
router.post("/register", async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();
    res
      .status(201)
      .json({ message: "Student registered successfully", student });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/login", (req, res) => {
  res.render("student/login");
});

// Student login route
router.post("/login", async (req, res) => {
  try {
    const { usn, password } = req.body;

    if (!usn || !password) {
      return res
        .status(400)
        .json({ message: "Please provide usn, name, and password." });
    }

    const student = await Student.findOne({ usn, password });
    const passTypes = await PassType.find({});

    if (!student) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    res.render("student/studentHome", { student, passTypes });
    // res.status(200).json({
    //   message: "Login successful",
    //   student,
    // });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:id/pass-history", async (req, res) => {
  try {
    const studentId = req.params.id;
    const student = await Student.findById(studentId).populate({
      path: "passHistory",
      populate: [
        { path: "passType", select: "name" },
        { path: "approvedBy", select: "name phone" },
      ],
    });

    if (!student) return res.status(404).send("Student not found");

    res.render("student/passHistory", {
      passHistory: student.passHistory,
      student,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

module.exports = router;
