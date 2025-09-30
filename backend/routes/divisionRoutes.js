const express = require("express");
const router = express.Router();
const Division = require("../models/Division");
const HostelBlock = require("../models/HostelBlock");


// Create a division
router.post("/register", async (req, res) => {
  try {
    const { name, hostelBlock, students, wardens } = req.body;
    if (!name || !hostelBlock) {
      return res
        .status(400)
        .json({ message: "name and hostelBlock ID are required" });
    }

    const division = new Division({
      name,
      hostelBlock,
      students: students || [],
      wardens: wardens || [],
    });

    await division.save();

    // Update hostel block to include this division
    await HostelBlock.findByIdAndUpdate(hostelBlock, {
      $push: { divisions: division._id },
    });

    res
      .status(201)
      .json({ message: "Division created and linked to block", division });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error creating division", error: err.message });
  }
});

// Edit form for Division
router.get('/:id/edit', async (req, res) => {
const division = await Division.findById(req.params.id);
const hostelBlocks = await HostelBlock.find({});
res.render('admin/editDivision', { division, hostelBlocks });
});

// Update Division
router.put('/:id', async (req, res) => {
try {
const { name, hostelBlock } = req.body;
await Division.findByIdAndUpdate(req.params.id, { name, hostelBlock });
res.redirect('/admin/dashboard');
} catch (err) {
console.error(err);
res.status(500).send('Error updating division');
}
});

// Delete Division
router.delete('/:id', async (req, res) => {
try {
await Division.findByIdAndDelete(req.params.id);
res.redirect('/admin/dashboard');
} catch (err) {
console.error(err);
res.status(500).send('Error deleting division');
}
});
module.exports = router;
