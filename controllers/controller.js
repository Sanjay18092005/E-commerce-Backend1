const Products = require("../model/Products");
const { sendSocket } = require("../utils/socket");

const getProducts = async (req, res) => {
  try {
    //  req.on("close", () => {
    //   console.log("Client disconnected");
    // });
    const { search = "" } = req.query;

    const query = {
      isDeleted: false,
    };

    if (search) {
      query.productName = {
        $regex: search,
        $options: "i",
      };
    }

    const products = await Products.find(query);

    // if (req.destroyed) {
    //   return;
    // }

    res.json(products);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

const createProduct = async (req, res) => {
  try {
    
    const product = await Products.create(req.body);
    sendSocket("productCreated",product)
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

const getGroceries = async (req, res) => {
  try {
    const products = await Products.find({ isDeleted: false,productCatagory:"groceries" });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getFashion = async (req, res) => {
  try {
    const products = await Products.find({ isDeleted: false,productCatagory:"fashion" });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getElectronics = async (req, res) => {
  try {
    const products = await Products.find({ isDeleted: false,productCatagory:"electronics"});
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateProduct = async (req, res) => {
  try {

    const product = await Products.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    sendSocket("productUpdated",product)

    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    await Products .findByIdAndUpdate(req.params.id, { isDeleted: true });
    sendSocket("productDeleted",req.params.id);
    res.json({ message: "Deleted Successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


module.exports = {
  createProduct,
  getGroceries,
  getElectronics,
  getFashion,
  updateProduct,
  deleteProduct,
  getProducts
};
