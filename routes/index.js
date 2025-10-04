const express=require('express');
const router=express.Router();
const isloggedin=require("../middlewares/isLoggedIn")
const productModel = require("../models/product-model");
const userModel = require("../models/user-model");


router.get('/',function(req,res){
    let error=req.flash("error");
    res.render("index",{ error,loggedin:false});
});

router.get("/shop",isloggedin,async function(req,res){
    try {
        const products = await productModel.find(); // fetch all products
        let success=req.flash("success");
        res.render("shop", { products,success });
    } catch(err) {
        console.log(err);
        req.flash("error", "Unable to load products");
        res.redirect("/");
    }
});

router.get("/add-to-cart/:productid",isloggedin,async function(req,res){
   let user=await userModel.findOne({email:req.user.email});
   user.cart.push(req.params.productid);
   await user.save();
   req.flash("success","item added to cart");
   return res.redirect("/shop");
});


router.get("/cart",isloggedin,async function(req,res){
    let user=await userModel.findOne({email:req.user.email}).populate("cart");
    
  user.cart.forEach((item) => {
    item.total = Number(item.price) + 20 - Number(item.discount);
  });
    res.render("cart",{user});
});
module.exports=router;