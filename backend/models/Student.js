const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  usn: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  roomNo: { type: String, required: true },
  hostelBlock: {
    type: Schema.Types.ObjectId,
    ref: "HostelBlock",
    required: true,
  },
  division: {
    type: Schema.Types.ObjectId,
    ref: "Division",
    required: true, 
  },
  isRequested:{ type: Boolean, required:true, default: false },
  password: { type: String, required: true },
  year: { type: Number, required: true }, // e.g., 1, 2, 3, 4, 5
  role: { type: String, default: "student" },
  passHistory:[{
    type:Schema.Types.ObjectId,
    ref:'Pass'
}],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Student", studentSchema);
