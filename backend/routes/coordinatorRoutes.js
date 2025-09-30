const express = require("express");
const Coordinator = require("../models/Coordinator");
const Pass = require("../models/Pass");
const router = express.Router();
const Warden = require("../models/Warden");

router.post("/register", async (req, res) => {
  try {
    const coordinator = new Coordinator(req.body);
    await coordinator.save();
    res
      .status(201)
      .json({ message: "Coordinator registered successfully", coordinator });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/login", (req, res) => {
  res.render("coordinator/login");
});

//Login post logic for the coordinator
router.post("/login", async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).send("Please provide both phone and password.");
    }

    const coordinator = await Coordinator.findOne({ phone, password })
      .populate({
        path: "currentPassIncoming",
        populate: [
          { path: "student", select: "name" },
          { path: "passType", select: "name" },
        ],
      })
      .populate({
        path: "currentPassOutgoing",
        populate: [
          { path: "student", select: "name" },
          { path: "passType", select: "name" },
        ],
      });

    if (!coordinator) {
      return res.status(401).send("Invalid phone number or password.");
    }

    // console.log(warden);

    // Render EJS with warden details
    res.render("coordinator/dashboard", { coordinator });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error.");
  }
});

router.post("/mark-entered", async (req, res) => {
  const { passId, coordinatorId } = req.body;
  try {
    // 1. Find and update the pass
    const pass = await Pass.findById(passId);
    if (!pass) return res.status(404).send("Pass not found");
    pass.inTime = new Date();
    pass.status = "inLab";
    await pass.save();

    // 2. Update Coordinator: move pass from incoming to outgoing
    await Coordinator.findByIdAndUpdate(coordinatorId, {
      $pull: { currentPassIncoming: passId },
      $push: { currentPassOutgoing: passId },
    });

   // console.log(pass);
    // 3. Update Warden: move pass from approved to ongoing
    if (pass.approvedBy) {
      await Warden.findByIdAndUpdate(pass.approvedBy, {
        $pull: { currentPassRequestApproved: passId },
        $push: { currentPassOngoing: passId },
      });
    }

    // 4. Re-fetch coordinator with populated pass data
    const coordinator = await Coordinator.findById(coordinatorId)
      .populate({
        path: "currentPassIncoming",
        populate: [
          { path: "student", select: "name" },
          { path: "passType", select: "name" },
        ],
      })
      .populate({
        path: "currentPassOutgoing",
        populate: [
          { path: "student", select: "name" },
          { path: "passType", select: "name" },
        ],
      });

    if (!coordinator) {
      return res.status(401).send("Invalid phone number or password.");
    }

    res.render("coordinator/dashboard", { coordinator });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

//Coordinator puts that the student has left the lab
router.post("/mark-exited", async (req, res) => {
  const { passId, coordinatorId } = req.body;
  try {
    const pass = await Pass.findById(passId);
    if (!pass) return res.status(404).send("Pass not found");
    pass.outTime = new Date();
    pass.status = "outLab";
    await pass.save();

    await Coordinator.findByIdAndUpdate(coordinatorId, {
      $pull: { currentPassOutgoing: passId },
    });
    const coordinator = await Coordinator.findById(coordinatorId)
      .populate({
        path: "currentPassIncoming",
        populate: [
          { path: "student", select: "name" },
          { path: "passType", select: "name" },
        ],
      })
      .populate({
        path: "currentPassOutgoing",
        populate: [
          { path: "student", select: "name" },
          { path: "passType", select: "name" },
        ],
      });

    if (!coordinator) {
      return res.status(401).send("Invalid phone number or password.");
    }

    res.render("coordinator/dashboard", { coordinator });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

module.exports = router;
