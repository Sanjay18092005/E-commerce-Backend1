const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const isSuperAdmin = require("../middleware/isSuperAdmin");

const {
  createRole,
  getRoles,
  updatePermissions,
} = require("../controllers/roleController");

router.get("/", auth, isSuperAdmin, getRoles);

router.post("/", auth, isSuperAdmin, createRole);

router.put("/", auth, isSuperAdmin, updatePermissions);

module.exports = router;