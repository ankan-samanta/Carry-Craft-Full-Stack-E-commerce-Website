const express = require('express');
const router = express.Router();
const {registerUser}=require("../controllers/pathController");
const {loginUser}=require("../controllers/pathController");
const {logoutUser}=require("../controllers/pathController");


router.get('/', function(req, res) {
    res.send("Users Home Page");
});

router.post('/register',registerUser);

router.post("/login",loginUser);

router.get("/logout",logoutUser);

module.exports=router;