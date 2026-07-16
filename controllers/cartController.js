const User = require("../model/User");
const Products = require("../model/Products");
const { sendToUser, sendSocket } = require("../utils/socket");
const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    const user = await User.findById(req.user.userId);

    const existingItem = user.cart.find(
      (item) => item.productId.toString() === productId
    );
    const product = await Products.findById(productId);

    // if (product.availableQuantity < product.cartQuantity) {
    //   return res.status(400).json({
    //     message: "Out of stock",
    //   });
    // }

    if (existingItem) {
      existingItem.quantity += quantity;
    }
    else {
      user.cart.push({
        productId,
        quantity,
      });
    }
    product.cartQuantity += quantity;
    await product.save();
    await user.populate("cart.productId");
    await user.save();
    sendToUser(user._id.toString(), "cartUpdated", user.cart);
    res.status(200).json({
      success: true,
      cart: user.cart,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getCart = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).populate(
      "cart.productId"
    );

    res.status(200).json({
      cart: user.cart,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    const user = await User.findById(req.user.userId);
    const item = user.cart.find(
      (item) => item.productId.toString() === productId
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found",
      });
    }

    const product = await Products.findById(productId);

    product.cartQuantity -= item.quantity;

    await product.save();
    user.cart = user.cart.filter(
      (item) => item.productId.toString() !== productId
    );
    await user.populate("cart.productId");
    await user.save();
    sendToUser(user._id.toString(), "cartUpdated", user.cart);
    res.status(200).json({
      success: true,
      cart: user.cart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const increaseQuantity = async (req, res) => {
  try {
    const { productId } = req.params;

    const user = await User.findById(req.user.userId);

    const item = user.cart.find(
      (item) => item.productId.toString() === productId
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart",
      });
    }
    const product = await Products.findById(productId);

    if (product.availableQuantity <= product.cartQuantity) {
      return res.status(400).json({
        message: "out of stock",
      });
    }

    item.quantity += 1;
    product.cartQuantity += 1;

    await product.save();

    await user.populate("cart.productId");
    await user.save();
    sendToUser(user._id.toString(), "cartUpdated", user.cart);
    res.status(200).json({ success: true, cart: user.cart });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const decreaseQuantity = async (req, res) => {
  try {
    const { productId } = req.params;

    const user = await User.findById(req.user.userId);

    const item = user.cart.find(
      (item) => item.productId.toString() === productId
    );
    const product = await Products.findById(productId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart",
      });
    }

    if (item.quantity > 1) {
      item.quantity--;

      product.cartQuantity--;
      await product.save();
    }
    else {
      product.cartQuantity -= item.quantity;
      user.cart = user.cart.filter(
        (cartItem) => cartItem.productId.toString() !== productId
      );
    }

    await user.save();
    await user.populate("cart.productId");
    sendToUser(user._id.toString(), "cartUpdated", user.cart);
    res.status(200).json({
      success: true,
      cart: user.cart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const buyCartItem = async (req, res) => {
  const { productId } = req.params;

  const user = await User.findById(req.user.userId);

  const cartItem = user.cart.find((i) => i.productId.toString() == productId);
  // console.log("Requested Product ID:", productId);

  console.log(
    "Cart:",
    user.cart.map((item) => ({
      productId: item.productId.toString(),
      quantity: item.quantity})));

  if (!cartItem) return res.status(404).json({ message: "Not Found" });

  const product = await Products.findById(productId);

  if (product.availableQuantity < cartItem.quantity) {
    return res.status(400).json({
      message: "Not enough stock",
    });
  }

  product.availableQuantity -= cartItem.quantity;

  product.cartQuantity -= cartItem.quantity;

  user.cart = user.cart.filter((i) => i.productId.toString() != productId);

  await product.save();
  await user.save();

  await user.populate("cart.productId");

  sendToUser(user._id.toString(), "cartUpdated", user.cart);

  sendSocket("productUpdated", product);

  res.json({
    cart: user.cart,
    product,
  });
};

module.exports = {
  addToCart,
  getCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  buyCartItem,
};
