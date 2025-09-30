const express = require("express");
const router = express.Router();
const Pass = require("../models/Pass");
const Student = require("../models/Student");
const Division = require("../models/Division");
const Warden = require("../models/Warden");
const Coordinator = require("../models/Coordinator");

//Requesting for the pass by studnet
router.post("/student/:id/request", async (req, res) => {
  try {
    const { passType, startTime, endTime } = req.body;
    const studentId = req.params.id;

    if (!studentId || !passType || !startTime || !endTime) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Validate student and get division
    const student = await Student.findById(studentId).populate("division");
    if (!student || !student.division) {
      return res.status(404).json({ message: "Student or Division not found" });
    }

    const division = await Division.findById(student.division);
    if (!division) {
      return res.status(404).json({ message: "Division not found" });
    }

    const pass = new Pass({
      student: studentId,
      passType,
      startTime,
      endTime,
    });

    await pass.save();

    //Student cannot request for new pass now
    await Student.findByIdAndUpdate(studentId, {
      isRequested: true,
    });

    //warden

    // Update each warden in that division
    await Warden.updateMany(
      { _id: { $in: division.wardens } },
      { $push: { currentPassRequestPending: pass._id } }
    );

    //lab coordinator
    res
      .status(201)
      .json({ message: "Pass request submitted successfully", pass });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

//Warden approves the request pass from the student
router.post("/approve", async (req, res) => {
  try {
    const { wardenId, passId } = req.query;

    //const { wardenId, passId }=req.body;
    if (!wardenId || !passId) {
      return res.status(400).json({ message: "wardenId and passId required" });
    }

    // Step 1: Find the pass with populated passType
    const pass = await Pass.findById(passId).populate({
      path: "passType",
      populate: {
        path: "Coordinator.coordinators",
        model: "Coordinator",
      },
    });

    //console.log(pass);
    if (!pass) return res.status(404).json({ message: "Pass not found" });

    // Update pass status
    pass.status = "approved";
    pass.approvedBy = wardenId;
    await pass.save();

    // Remove from warden pending
    await Warden.findByIdAndUpdate(wardenId, {
      $pull: { currentPassRequestPending: passId },
    });

    // Step 4: If coordinators are required, update all of them
    const passType = pass.passType;
    if (
      passType &&
      passType.Coordinator &&
      passType.Coordinator.isCoordinator &&
      Array.isArray(passType.Coordinator.coordinators)
    ) {
      // Push to each coordinator’s currentPassIncoming
      await Coordinator.updateMany(
        { _id: { $in: passType.Coordinator.coordinators } },
        { $push: { currentPassIncoming: pass._id } }
      );

      // And push to warden’s currentPassRequestApproved
      await Warden.findByIdAndUpdate(wardenId, {
        $push: { currentPassRequestApproved: passId },
      });
    } else {
      // Else no coordinator needed, mark directly as ongoing for warden
      await Warden.findByIdAndUpdate(wardenId, {
        $push: { currentPassOngoing: passId },
      });

      // Also update pass status as ongoing immediately
      pass.status = "ongoing";
      pass.inTime = new Date();

      await pass.save();
    }

    res.status(200).json({ message: "Pass approved successfully." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

//Warden rejects the request pass from the student
router.post("/reject", async (req, res) => {
  try {
    //const { wardenId, passId } = req.query;
    const { reason, wardenId, passId } = req.body; // optional

    console.log(wardenId, passId, reason);
    const pass = await Pass.findById(passId);

    if (!pass) return res.status(404).json({ message: "Pass not found" });

    const studentId = pass.student;

    // Update student: isRequested = false
    await Student.findByIdAndUpdate(studentId, {
      isRequested: false,
 $push: { passHistory: passId },
    });

    // Remove pass from warden’s pending
    await Warden.findByIdAndUpdate(wardenId, {
      $pull: { currentPassRequestPending: passId },
       $push: { passHistory: passId },
    });

    // Delete pass
  //  await Pass.findByIdAndDelete(passId);

    // Send response
    res.status(200).json({
      message: `Pass rejected.${reason ? " Reason: " + reason : ""}`,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

//Warden marks the return of the student from the lab
router.post("/mark-returned", async (req, res) => {
  try {
    const { passId, wardenId, studentId } = req.body;

    if (!passId || !wardenId || !studentId) {
      return res.status(400).send("Missing passId, wardenId or studentId");
    }

    // Get the pass with populated passType
    const pass = await Pass.findById(passId).populate("passType");
    if (!pass) return res.status(404).send("Pass not found");

    // Set status to completed
    pass.status = "completed";

    // Set correct time field based on coordinator requirement
    if (pass.passType?.Coordinator?.isCoordinator === true) {
      pass.returnedTime = new Date();
    } else {
      pass.returnedTime = new Date(); // for coordinator-less pass
    }

    await pass.save();


    // Remove from currentPassOngoing
    await Warden.findByIdAndUpdate(wardenId, {
      $pull: { currentPassOngoing: passId },
      $push: { passHistory: passId },
    });

    // Set student' s isRequested = false
    await Student.findByIdAndUpdate(studentId, {
      isRequested: false,
      $push: { passHistory: passId },
    });

    res.redirect("back"); // or render updated dashboard
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

module.exports = router;
