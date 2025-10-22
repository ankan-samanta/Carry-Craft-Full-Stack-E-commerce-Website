const express=require('express');
const router=express.Router();
const isloggedin=require("../middlewares/isLoggedIn")
const productModel = require("../models/product-model");
const userModel = require("../models/user-model");
// const ownerModel = require("../models/owner-model");


router.get('/',function(req,res){
    let error=req.flash("error");
    res.render("index",{ error,loggedin:false});
});

router.get("/admin/login",function(req,res){
    let error=req.flash("error");
    res.render("adminlogin",{ error,loggedin:false});
    
});

// router.get("/shop",isloggedin,async function(req,res){
//     // try {
//     //     const products = await productModel.find(); // fetch all products
//     //     let success=req.flash("success");
//     //     res.render("shop", { products,success });
//       try {
//     const sortBy = req.query.sortby;            // reads ?sortby=newest or ?sortby=popular
//     let products;

//     if (sortBy === "newest") {
//       // newest first
//       products = await productModel.find().sort({ createdAt: -1 });
//     } else {
//       // popular (default) — just return natural order (or change later to popularity)
//       products = await productModel.find();
//     }

//     const success = req.flash("success");
//     res.render("shop", { products, success, sortby: sortBy || "popular" });
//     } catch(err) {
//         console.error(err);
//         req.flash("error", "Unable to load products");
//         res.redirect("/");
//     }
// });

// router.get("/add-to-cart/:productid",isloggedin,async function(req,res){
//    let user=await userModel.findOne({email:req.user.email});
//    user.cart.push(req.params.productid);
//    await user.save();
//    req.flash("success","item added to cart");
//    return res.redirect("/shop");
// });

// router.get("/shop", isloggedin, async (req, res) => {
//   try {
//     const sortBy = req.query.sortby || "popular"; // default
//     let products;

//     if (sortBy === "newest") {
//       // Newest first
//       products = await productModel.find().sort({ createdAt: -1 });

//       // If createdAt is missing for old products, fallback to _id
//       if (!products.some(p => p.createdAt)) {
//         products = await productModel.find().sort({ _id: -1 });
//       }
//     } else {
//       // Popular / default
//       products = await productModel.find(); // or add custom popularity later
//     }

//     const success = req.flash("success");
//     res.render("shop", { products, success, sortby: sortBy });
//   } catch (err) {
//     console.error(err);
//     req.flash("error", "Unable to load products");
//     res.redirect("/");
//   }
// });

router.get("/shop", isloggedin, async (req, res) => {
  try {
    const sortBy = req.query.sortby || "popular";
    const filter = req.query.filter || "all";
    let products;
    let query = {};

    if (filter === "newcollection") {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      query.createdAt = { $gte: thirtyDaysAgo };
    } else if (filter === "discounted") {
      query.discount = { $gt: 0 };
    }

    if (sortBy === "newest") {
      products = await productModel.find(query).sort({ createdAt: -1 });
      if (!products.some(p => p.createdAt)) {
        products = await productModel.find(query).sort({ _id: -1 });
      }
    } else {
      products = await productModel.find(query);
    }

    const success = req.flash("success");
    res.render("shop", { products, success, sortby: sortBy, filter:filter,activePage: 'shop' });
  } catch (err) {
    console.error(err);
    req.flash("error", "Unable to load products");
    res.redirect("/");
  }
});




router.get("/add-to-cart/:productid", isloggedin, async (req, res) => {
    try {
        const user = await userModel.findOne({ email: req.user.email }).populate("cart.product");

        const cartItem = user.cart.find(item => item.product && item.product._id.toString() === req.params.productid);

        if (cartItem) {
            cartItem.quantity += 1; // increase quantity
        } else {
            user.cart.push({ product: req.params.productid, quantity: 1 });
        }

        await user.save();
        req.flash("success", "Item added to cart");
        res.redirect("/cart");
    } catch(err) {
        console.error(err);
        req.flash("error", "Unable to add product to cart");
        res.redirect("/shop");
    }
});

// Remove entire product from cart
router.get("/cart/remove/:productid", isloggedin, async (req, res) => {
    try {
        const user = await userModel.findOne({ email: req.user.email });

        // Remove the product entirely
        user.cart = user.cart.filter(item => item.product._id.toString() !== req.params.productid);

        await user.save();
        req.flash("success", "Product removed from cart");
        res.redirect("/cart");
    } catch (err) {
        console.log(err);
        req.flash("error", "Unable to remove product");
        res.redirect("/cart");
    }
});


// Remove from cart route

router.get("/remove-from-cart/:productid", isloggedin, async function(req, res) {
    try {
        const user = await userModel.findOne({ email: req.user.email });

        user.cart = user.cart.map(item => {
            if (item.product && item.product.toString() === req.params.productid) {
                item.quantity -= 1; // decrease quantity
            }
            return item;
        }).filter(item => item.quantity > 0); // remove if quantity <= 0

        await user.save();
        req.flash("success", "Item updated in cart");
        res.redirect("/cart");
    } catch(err) {
        console.log(err);
        req.flash("error", "Unable to update cart");
        res.redirect("/cart");
    }
});




router.get("/cart", isloggedin, async function(req, res){
    try {
        const user = await userModel.findOne({ email: req.user.email }).populate("cart.product");

user.cart.forEach(item => {
    if(item.product){ // safety check
        item.total = (item.product.price * item.quantity) + 20 - (item.product.discount || 0);
    }
});
  const success = req.flash("success");
        res.render("cart", { user, success, activePage: 'cart' });
    } catch(err) {
        console.error(err);
        req.flash("error", "Unable to load cart");
        res.redirect("/shop");
    }
});




// router.get("/cart",isloggedin,async function(req,res){
//     let user=await userModel.findOne({email:req.user.email}).populate("cart");
    
//   user.cart.forEach((item) => {
//     item.total = Number(item.price) + 20 - Number(item.discount);
//   });
//     res.render("cart",{user});
// });

// Place order route
router.post("/place-order", isloggedin, async (req, res) => {
    try {
        // Find the logged-in user
        const user = await userModel.findOne({ email: req.user.email });

        if (!user || user.cart.length === 0) {
            req.flash("error", "Your cart is empty");
            return res.redirect("/cart");
        }

        // Here, you can optionally save the order to user.orders or database
        user.orders.push({
            items: user.cart,
            date: new Date(),
            totalAmount: user.cart.reduce((acc, item) => acc + item.total, 0)
        });

        // Clear the cart
        user.cart = [];
        await user.save();

        // Redirect to the confirmation page
        res.render("placeorder", { success: "Order placed successfully!",
            user: user, 
            loggedin:true,             
            activePage: "placeorder" });
    } catch (err) {
        console.error(err);
        req.flash("error", "Unable to place order. Try again.");
        res.redirect("/cart");
    }
});



module.exports=router;