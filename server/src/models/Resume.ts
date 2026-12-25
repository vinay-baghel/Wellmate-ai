import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    fileName: {
      type: String,
      required: true,
    },

    extractedText: {
      type: String,
      required: true,
    },

    targetRole: {
      type: String,
      required: true,
    },

    atsScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    summary: {
      type: String,
      required: true,
    },

    skills: {
      matched: {
        type: [String],
        default: [],
      },
      missing: {
        type: [String],
        default: [],
      },
    },

    strengths: {
      type: [String],
      default: [],
    },

    weaknesses: {
      type: [String],
      default: [],
    },

    suggestions: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

const ResumeModel = mongoose.model("Resume", resumeSchema);

export default ResumeModel;