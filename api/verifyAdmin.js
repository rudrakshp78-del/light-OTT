const verify = require("./verifyToken");
const User = require("./models/User");

async function verifyAdmin(req, res, next) {
  verify(req, res, async () => {
    try {
      const user = await User.findById(req.user.id).select("email isAdmin");
      if (!user || !user.isAdmin) {
        return res.status(403).json("Admin access required.");
      }

      const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
      if (configuredEmail && user.email.toLowerCase() !== configuredEmail) {
        return res.status(403).json("Admin access is restricted to the single owner account.");
      }

      req.user.email = user.email;
      req.user.isAdmin = true;
      next();
    } catch (err) {
      return res.status(500).json(err);
    }
  });
}

module.exports = verifyAdmin;
