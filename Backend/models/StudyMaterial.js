const mongoose = require("mongoose");

const studyMaterialSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    subject: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    semester: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const StudyMaterial = mongoose.model(
  "StudyMaterial",
  studyMaterialSchema,
  "studyMaterials"
);

module.exports = StudyMaterial;