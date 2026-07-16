const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    productName: {
      type: String,
      required: true,
      trim: true,
    },
    productCatagory:{
          type: String,
          enum: ["fashion", "groceries", "electronics"],
          required: true,
    },
     availableQuantity: {
    type: Number,
    default: 0,
  },

  cartQuantity: {
    type: Number,
    default: 0,
  },

    description: {
      type: String,
      required: true,
    
   
    },
    price:{
        type:Number,
        required:true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    image:{
        type:String,
        default:"https://colorlib.com/wp/wp-content/uploads/sites/2/free-bootstrap-ecommerce-templates.png"
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Products", productSchema);
