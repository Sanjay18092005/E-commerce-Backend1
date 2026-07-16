const express = require("express");

const router = express.Router();

const auth = require("../middleware/auth");
// const {buyCartItem}=require("../controllers/controller");
const {
  addToCart,
  getCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,buyCartItem
} = require("../controllers/cartController");

router.post("/add", auth, addToCart);
router.get("/", auth, getCart);
router.post("/remove/:productId", auth, removeFromCart);
router.patch("/increase/:productId", auth, increaseQuantity);
router.patch("/decrease/:productId", auth, decreaseQuantity);
router.post("/buy/:productId",auth,buyCartItem);

module.exports = router;