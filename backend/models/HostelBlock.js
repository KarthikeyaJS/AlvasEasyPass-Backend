const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const hostelBlockSchema = new Schema(
  {
    hostelBlockName: {
      type: String,
      required: true,
      
    },
    divisions: [
      {
        type: Schema.Types.ObjectId,
        ref: "Division",
      },
    ],
  },
  { timestamps: true }
);
module.exports = mongoose.model('HostelBlock', hostelBlockSchema);