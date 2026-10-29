const mongoose = require("mongoose");

const placementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    company: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    package: {
      type: String,
      required: true,
    },
    lastDate: {
      type: String,
      required: true,
    },
    applyLink: {
      type: String,
      default: "#",
    },
    type: {
      type: String,
      required: true,
      default: "Full-Time",
    },
    description: {
      type: String,
      default: "",
    },
    eligibility: {
      type: String,
      default: "B.Tech / BCA / MCA (60%+)",
    },
    applicants: [
      {
        studentName: String,
        studentEmail: String,
        appliedAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Placement = mongoose.model(
  "Placement",
  placementSchema,
  "placements"
);

module.exports = Placement;