const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    profilePic: { type: String, default: "" },
    isAdmin: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Enforce at most one admin account at the MongoDB level
UserSchema.index(
  { isAdmin: 1 },
  { unique: true, partialFilterExpression: { isAdmin: true } }
);

module.exports = mongoose.model("User", UserSchema);
