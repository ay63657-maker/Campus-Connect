const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    studentName: {
      type: String,
      required: true,
    },

    subject: {
      type: String,
      required: true,
    },

    totalClasses: {
      type: Number,
      required: true,
      min: 0,
    },

    attendedClasses: {
      type: Number,
      required: true,
      min: 0,
    },

    percentage: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Automatically calculate attendance percentage
attendanceSchema.pre("save", function () {
  if (this.totalClasses > 0) {
    this.percentage = Number(
      ((this.attendedClasses / this.totalClasses) * 100).toFixed(2)
    );
  } else {
    this.percentage = 0;
  }
});

const Attendance = mongoose.model(
  "Attendance",
  attendanceSchema,
  "attendance"
);

module.exports = Attendance;