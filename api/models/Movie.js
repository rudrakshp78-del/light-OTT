const mongoose = require("mongoose");

const LanguageTrackSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    code: { type: String, default: "" },
    video: { type: String, default: "" },
  },
  { _id: false }
);

const MovieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, unique: true },
    desc: { type: String },
    img: { type: String },
    imgTitle: { type: String },
    imgSm: { type: String },
    trailer: { type: String },
    video: { type: String },
    year: { type: String },
    limit: { type: Number },
    genre: { type: String },
    isSeries: { type: Boolean, default: false },
    languages: { type: [LanguageTrackSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Movies", MovieSchema);
