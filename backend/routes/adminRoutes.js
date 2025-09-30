const express = require("express");
const Admin = require("../models/Admin");
const router = express.Router();
const HostelBlock = require("../models/HostelBlock");
const Division=require('../models/Division');
router.post("/register", async (req, res) => {
  try {
    const admin = new Admin(req.body);
    await admin.save();
    res.status(201).json({ message: "Admin registered successfully", admin });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get("/login", (req, res) => {
  res.render("admin/login");
});

router.get("/dashboard", async (req, res) => {
  const hostelBlocks = await HostelBlock.find({});
  const divisions = await Division.find({}).populate(
    "hostelBlock",
    "hostelBlockName"
  );
  const formattedDivisions = divisions.map((div) => ({
    ...div.toObject(),
    hostelBlockName: div.hostelBlock?.hostelBlockName || "Unknown",
  }));
  res.render("admin/dashboard", {
    hostelBlocks,
    divisions: formattedDivisions,
  });
});

module.exports = router;
