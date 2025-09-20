const mongoose= require('mongoose');
const config=require("config");


const dbgr=require("debug")("development:mongoose");
//message comes from mongoose

mongoose.connect(`${config.get("MONGODB_URI")}/carrycraft`)
.then(function(){
    dbgr("Mongoose connected successfully");
})
.catch(function(err){
    dbgr("Mongoose connection failed");
    dbgr(err);
});

module.exports=mongoose.connection