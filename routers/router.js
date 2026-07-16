const express=require("express");
const router=express.Router();
const controller=require("../controllers/controller");

router.get("/electronics",controller.getElectronics);
router.get("/groceries",controller.getGroceries);
router.get("/products", controller.getProducts);
router.get("/fashion",controller.getFashion);
router.post("/",controller.createProduct);
router.delete("/:id",controller.deleteProduct);
router.patch("/:id",controller.updateProduct);


module.exports=router;