const express = require('express');
const router = express.Router();
const ownerModel=require('../models/owner-model');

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

router.get('/admin', function(req, res) {
  let success=req.flash("success");
    res.render("createproducts",{success:success} );
});



module.exports=router;