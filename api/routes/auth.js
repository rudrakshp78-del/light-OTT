const router = require("express").Router();
const User = require("../models/User");
const CryptoJS = require("crypto-js");
const jwt = require("jsonwebtoken");

//REGISTER
router.post("/register", async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json("Username, email, and password are required.");
  }

  const newUser = new User({
    username: username.trim(),
    email: email.trim(),
    password: CryptoJS.AES.encrypt(
      password,
      process.env.SECRET_KEY,
    ).toString(),
    isAdmin: false,
  });

  try {
    const user = await newUser.save();
    const { password: _, ...info } = user._doc;
    return res.status(201).json(info);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json("Username or email already exists.");
    }
    return res.status(500).json(err);
  }
});

//login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json("Email and password are required.");
  }

  try {
    const user = await User.findOne({ email: email.trim() });
    if (!user) {
      return res.status(401).json("Wrong password or email!");
    }

    const bytes = CryptoJS.AES.decrypt(user.password, process.env.SECRET_KEY);
    const originalPassword = bytes.toString(CryptoJS.enc.Utf8);

    if (originalPassword !== password) {
      return res.status(401).json("Wrong password or email!");
    }

    const configuredAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const isEffectiveAdmin = Boolean(
      user.isAdmin &&
        (!configuredAdminEmail || user.email.toLowerCase() === configuredAdminEmail)
    );

    const accessToken = jwt.sign(
      { id: user._id, isAdmin: isEffectiveAdmin },
      process.env.SECRET_KEY,
      { expiresIn: "5d" }
    );

    const { password: _, ...info } = user._doc;

    return res.status(200).json({ ...info, isAdmin: isEffectiveAdmin, accessToken });
  } catch (err) {
    return res.status(500).json(err);
  }
});

module.exports = router;
