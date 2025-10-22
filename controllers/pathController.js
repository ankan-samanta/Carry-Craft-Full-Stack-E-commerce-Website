const userModel=require('../models/user-model');
// const c = require('config');
const bcrypt = require('bcrypt');
const jwt=require("jsonwebtoken");
// const e = require('express');
const {generateToken}=require("../utils/generatetoken");
const ownerModel=require("../models/owner-model");

module.exports.loginAdmin= async function(req, res) {
    try {
        const { email, password } = req.body;
        const owner = await ownerModel.findOne({ email: email });

        if (!owner) {
            req.flash("error", "Incorrect email or password.");
            return res.redirect("/admin/login");
        }

        if(password === owner.password) {
         req.flash("success", "Admin logged in successfully.");
         return res.redirect("/owners/admin"); 
        }else{  
          req.flash("error", "Incorrect email or password.");
        }
      } catch (err) {
        console.error("Admin Login Error:", err.message);
        req.flash("error", "An unexpected error occurred during login.");
      }
       return res.redirect("/admin/login");
    }
    ;


module.exports.registerUser=async function(req, res) {
    try{
        let {fullname, email, password} = req.body;

                if (!fullname || !email || !password) {
            req.flash("error", "Please fill in all fields to create an account.");
            return res.redirect("/");
        }
    let existinguser=await userModel.findOne({email:email});
    if(existinguser){
         req.flash("error","you already have an account,please login..")
         return res.redirect("/")
    }

    bcrypt.genSalt(10, function(err, salt) {
    bcrypt.hash(password, salt,async function(err, hash) {
        if(err) {
            return res.status(500).send(err.message);
        }else{
    let user= await userModel.create({
    fullname: fullname,
    email: email,   
    password: hash
     });
     let token=generateToken(user)
   res.cookie("token",token,{
     httpOnly: true,
      maxAge: 60 * 60 * 1000 // 1 hour
    });
   req.flash("success","user created successfully");
   return res.redirect("/shop");
        }
    });
});

}catch(err){
    res.send(err.message);
      req.flash("error", "Something went wrong");
    return res.redirect("/");
} 
 
};

module.exports.loginUser=async function(req,res){
    let {email,password}=req.body;

    let user= await userModel.findOne({email:email});
    if(!user){
         req.flash("error","incorrect email or password");
         return res.redirect("/");
    }

    bcrypt.compare(password,user.password,function(err,result){
        if(result){
             let token=generateToken(user)
             res.cookie("token",token,{
      httpOnly: true,
      maxAge: 60 * 60 * 1000 // 1 hour
    });
                req.flash("success", "Login successful!");  // <-- Add this

             res.redirect("/shop");
        }else{
            req.flash("error","email or password encrypt");
            return res.redirect("/")
        }
    });
};

module.exports.logoutUser=function(req,res){
    res.cookie("token","");
    res.redirect("/");
}