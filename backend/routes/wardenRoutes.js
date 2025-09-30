const express = require("express");
const Warden = require("../models/Warden");
const Pass = require("../models/Pass");
const Student = require("../models/Student");
const PassType = require("../models/PassType");
const router = express.Router();


//Warden regsiter
router.post("/register", async (req, res) => {
  try {
    const warden = new Warden(req.body);
    await warden.save();
    res.status(201).json({ message: "Warden registered successfully", warden });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//Warden login
router.get("/login", (req, res) => {
  res.render("warden/login");
});

//Warden login route
router.post("/login", async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).send("Please provide both phone and password.");
    }

    const warden = await Warden.findOne({ phone, password })
      .populate({
        path: "currentPassRequestPending",
        populate: [
          { path: "student", select: "name" },
          { path: "passType", select: "name" },
        ],
      })
      .populate({
        path: "currentPassRequestApproved",
        populate: [
          { path: "student", select: "name" },
          { path: "passType", select: "name" },
        ],
      })
      .populate({
        path: "currentPassOngoing",
        populate: [
          { path: "student", select: "name" },
          { path: "passType", select: "name" },
        ],
      }).populate({
    path: 'assignedDivisions',
    select: 'name' // or 'name' if that's the correct field in Division schema
  });

    if (!warden) {
      return res.status(401).send("Invalid phone number or password.");
    }

   // console.log(warden);

    // Render EJS with warden details
    res.render("warden/dashboard", { warden });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error.");
  }
});


//Warden pass History
router.get('/:id/pass-history', async (req, res) => {
try {
const wardenId = req.params.id;
const warden = await Warden.findById(wardenId)
  .populate({
    path: 'passHistory',
    populate: [
      { path: 'passType', select: 'name' },
      { path: 'student', select: 'name usn' }
    ]
  });

if (!warden) return res.status(404).send('Warden not found');

res.render('warden/passHistory', {
  warden,
  passHistory: warden.passHistory
});
} catch (err) {
console.error(err);
res.status(500).send('Server error');
}
});


module.exports = router;
