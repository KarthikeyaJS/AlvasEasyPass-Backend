const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const passTypeSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    Coordinator: {
      isCoordinator: {
        type: Boolean,
        required: true,
      },
       coordinators: [
        {
          type: Schema.Types.ObjectId,
          ref: "Coordinator",
          default: null,
        }
      ],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("PassType", passTypeSchema);
