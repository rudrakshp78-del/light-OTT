const router = require("express").Router();
const User = require("../models/User");
const CryptoJS = require("crypto-js");
const verify = require("../verifyToken");
const verifyAdmin = require("../verifyAdmin");

// UPDATE (never allow changing isAdmin via API)
router.put("/:id", verify, async (req, res) => {
  if (req.user.id === req.params.id) {
    const updates = { ...req.body };
    delete updates.isAdmin;

    if (updates.password) {
      updates.password = CryptoJS.AES.encrypt(
        updates.password,
        process.env.SECRET_KEY
      ).toString();
    }

    try {
      const updatedUser = await User.findByIdAndUpdate(
        req.params.id,
        { $set: updates },
        { new: true }
      ).select("-password");
      if (!updatedUser) {
        return res.status(404).json("User not found.");
      }
      return res.status(200).json(updatedUser);
    } catch (err) {
      return res.status(500).json(err);
    }
  }
  return res.status(403).json("You can update only your Account!");
});

// DELETE (only the single owner admin can delete other users; admin cannot be deleted)
router.delete("/:id", verifyAdmin, async (req, res) => {
  try {
    const target = await User.findById(req.params.id).select("isAdmin");
    if (!target) {
      return res.status(404).json("User not found.");
    }
    if (target.isAdmin) {
      return res.status(403).json("The single admin account cannot be deleted.");
    }
    await User.findByIdAndDelete(req.params.id);
    return res.status(200).json("User has been deleted.");
  } catch (err) {
    return res.status(500).json(err);
  }
});

// GET ONE
router.get("/find/:id", verify, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json("User not found.");
    }
    return res.status(200).json(user);
  } catch (err) {
    return res.status(500).json(err);
  }
});

// GET ALL (admin only, excludes passwords)
router.get("/", verifyAdmin, async (req, res) => {
  const query = req.query.new;
  try {
    const users = query
      ? await User.find().select("-password").sort({ _id: -1 }).limit(10)
      : await User.find().select("-password").sort({ createdAt: -1 });
    return res.status(200).json(users);
  } catch (err) {
    return res.status(500).json(err);
  }
});

// GET USER STATS (admin only)
router.get("/status", verifyAdmin, async (req, res) => {
  const today = new Date();
  today.setFullYear(today.getFullYear() - 1);

  try {
    const data = await User.aggregate([
      {
        $project: {
          month: { $month: "$createdAt" },
        },
      },
      {
        $group: {
          _id: "$month",
          total: { $sum: 1 },
        },
      },
    ]);
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json(err);
  }
});

module.exports = router;
