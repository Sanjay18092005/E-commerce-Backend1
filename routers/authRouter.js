const express = require("express");
const router = express.Router();
const User = require("../model/User");
const Role=require("../model/Role")
const authController = require("../controllers/authController");
const auth =require("../middleWare/auth");

router.post("/signup", authController.signup);
router.post("/login", authController.login);
router.get("/me",auth, async (req, res) => {
    // console.log(req.user);
  const user = await User.findById(req.user.userId).select("-password");
  const role = await Role.findOne({
  roleName: user.role,
});

 return res.status(200).json({
  ...user.toObject(),
  permissions: role?.permissions || [],
});
  
});
router.post("/logout", authController.logout);
module.exports = router;