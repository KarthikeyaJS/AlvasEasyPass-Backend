const express = require("express");
const router = express.Router();
const HostelBlock = require("../models/HostelBlock");
const Division =require('../models/Division')
const Warden=require('../models/Warden')
const Student=require('../models/Student')
// POST /api/hostel-blocks/create
router.post("/register", async (req, res) => {
  try {
    const { hostelBlockName } = req.body;
    if (!hostelBlockName) {
      return res.status(400).json({ message: "hostelBlockName is required" });
    }

    const newBlock = new HostelBlock({
      hostelBlockName,
      divisions: [],
    });

    await newBlock.save();
    res.status(201).json({ message: "Hostel block created", block: newBlock });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error creating hostel block", error: err.message });
  }
});

// Edit form for Hostel Block
router.get('/:id/edit', async (req, res) => {
const block = await HostelBlock.findById(req.params.id);
res.render('admin/editHostelBlock', { block });
});

// Update Hostel Block
router.put('/:id', async (req, res) => {
try {
await HostelBlock.findByIdAndUpdate(req.params.id, {
hostelBlockName: req.body.hostelBlockName
});
res.redirect('/admin/dashboard');
} catch (err) {
console.error(err);
res.status(500).send('Error updating hostel block');
}
});

// Delete Hostel Block
router.delete('/:id', async (req, res) => {
try {
await HostelBlock.findByIdAndDelete(req.params.id);
res.redirect('/admin/dashboard');
} catch (err) {
console.error(err);
res.status(500).send('Error deleting hostel block');
}
});


router.get('/:id/view', async (req, res) => {
const blockId = req.params.id;
const block = await HostelBlock.findById(blockId).populate({
path: 'divisions',
populate: [
{ path: 'wardens', select: 'name phone' },
{ path: 'students', select: 'name usn' }
]
});

const allDivisions = await Division.find({ hostelBlock: blockId });
const allWardens = await Warden.find({});
const allStudents = await Student.find({});

res.render('admin/viewHostelBlock', {
block,
allDivisions,
allWardens,
allStudents
});
});


router.post('/divisions/:id/add-warden', async (req, res) => {
const { id } = req.params;
const { wardenId } = req.body;
await Division.findByIdAndUpdate(id, { $addToSet: { wardens: wardenId } });
res.redirect('back');
});

router.post('/divisions/:id/add-student', async (req, res) => {
const { id } = req.params;
const { studentId } = req.body;
await Division.findByIdAndUpdate(id, { $addToSet: { students: studentId } });
res.redirect('back');
});
module.exports = router;
