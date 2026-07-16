const express = require("express");
const userRouter = express.Router();
const auth = require("../middleware/auth");
const isAdmin = require("../middleware/isAdmin");
const userController = require("../controllers/userController");
const isSuperAdmin=require("../middleware/isSuperAdmin")

userRouter.get("/", auth, isSuperAdmin, userController.getUsers);
userRouter.put("/:id", auth, isSuperAdmin, userController.updateUser);
userRouter.delete("/:id", auth, isSuperAdmin, userController.deleteUser);
// userRouter.patch("/:id/make-admin", auth, isAdmin, userController.makeAdmin);
userRouter.patch("/:id/activate", auth, isSuperAdmin, userController.activateUser);
userRouter.patch("/:id/deactivate", auth, isSuperAdmin, userController.deactivateUser);
userRouter.patch("/:id/role",auth,isSuperAdmin, userController.updateUserRole);
module.exports = userRouter;