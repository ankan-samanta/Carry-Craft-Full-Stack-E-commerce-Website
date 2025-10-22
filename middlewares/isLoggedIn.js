const jwt=require("jsonwebtoken");
const userModel=require("../models/user-model");

module.exports=async function(req,res,next){
    if(!req.cookies.token){
        req.flash("error","you need to login first");
            res.locals.loggedin = false;
    res.locals.user = null;
        return res.redirect("/");
    }

    try{
        let decoded = jwt.verify(req.cookies.token, process.env.JWT_KEY);
        let user = await userModel.findOne({email:decoded.email}).select("-password");
      
        if (!user) {
      req.flash("error", "Account no longer exists. Please sign up again.");
          res.locals.loggedin = false;
    res.locals.user = null;
      return res.redirect("/");
    }

    // If all good, attach user to request and continue
    req.user = user;
    res.locals.loggedin = true;
    res.locals.user = user;
    next();
  } catch (err) {
    // Case 3: token invalid/expired
    req.flash("error", "Session expired, please login again");
    return res.redirect("/");
  }
};