const express = require('express');
const router = express.Router();
const ownerModel=require('../models/owner-model');
const productModel=require('../models/product-model');
const {loginAdmin}=require("../controllers/pathController");

//in development only
if(process.env.NODE_ENV==='development'){
    router.post("/create",async (req,res)=>{
      let owners= await ownerModel.find();
      if(owners.length>0){
        return res.status(400).send("Only one owner allowed");
      }
        let {fullname,email,password}=req.body;
      let createdowner=await ownerModel.create({
        fullname:fullname,
        email:email,
        password:password,
});
      res.status(201).send(createdowner);
});
    
}

router.get('/admin', async function(req, res) {
  try {
    const products = await productModel.find(); // fetch all products
    const success = req.flash("success");
    res.render("admin", {
      products,        
      success});
  } catch (err) {
    console.error(err);
    req.flash("error", "Unable to load products");
    res.redirect("/");
  }
});


router.get("/createproducts", async function(req,res){  
    let success=req.flash("success");
  res.render("createproducts",{success:success} );

});

// Delete product
router.post('/delete-product/:id', async (req, res) => {
  try {
    await productModel.findByIdAndDelete(req.params.id);
    req.flash('success', 'Product deleted successfully');
    res.redirect('/owners/admin');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Unable to delete product');
    res.redirect('/owners/admin');
  }
});

// Delete product
router.get('/delete-product/:id', async (req, res) => {
  try {
    await productModel.findByIdAndDelete(req.params.id);
    req.flash('success', 'Product deleted successfully');
    res.redirect('/owners/admin');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Unable to delete product');
    res.redirect('/owners/admin');
  }
});

// Show edit form
router.get('/edit-product/:id', async (req, res) => {
  try {
    const product = await productModel.findById(req.params.id);
    if (!product) {
      req.flash('error', 'Product not found');
      return res.redirect('/owners/admin');
    }
    res.render('editproduct', { product, success: req.flash('success') });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Unable to load product');
    res.redirect('/owners/admin');
  }
});


// // Handle edit form submission
router.post('/edit-product/:id', async (req, res) => {
  try {
    const { name, price, bgcolor, panelcolor, textcolor } = req.body;
    await productModel.findByIdAndUpdate(req.params.id, {
      name,
      price,
      bgcolor,
      panelcolor,
      textcolor
    });
    req.flash('success', 'Product updated successfully');
    res.redirect('/owners/admin');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Unable to update product');
    res.redirect('/owners/admin');
  }
});

// GET delete all products
router.get('/delete-all-products', async (req, res) => {
  try {
    await productModel.deleteMany({});
    req.flash('success', 'All products deleted successfully');
    res.redirect('/owners/admin');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to delete all products');
    res.redirect('/owners/admin');
  }
});




router.post('/login',loginAdmin);
   

// router.get("/admin",function(req,res){  
//   res.render("createproducts");
// });

module.exports=router;