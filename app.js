const cookieParser = require('cookie-parser');
const express=require('express');
const app=express();
const path=require('path');
const db=require('./config/mongoose-connection');
const ownersRouter=require('./routes/ownersRouter');
const usersRouter=require('./routes/usersRouter');
const productsRouter=require('./routes/productsRouter');
const indexRouter = require('./routes/index');
const expressSession=require("express-session");
const flash=require("connect-flash");
// const isLoggedIn=require("./middlewares/isLoggedIn");

require('dotenv').config();

app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(cookieParser());
app.use(express.static(path.join(__dirname,'public')));
app.set('view engine','ejs');
app.use(expressSession({
   secret: process.env.EXPRESS_SESSION_SECRET || "fallbackSecretKey",
  resave: false,
  saveUninitialized:true,
})
);
app.use(flash());

// app.use((req, res, next) => {
//   res.locals.success = req.flash('success') || [];
//   res.locals.error   = req.flash('error')   || [];
//   next();
// });


// app.use(isLoggedIn);

app.use("/", indexRouter);   
app.use("/owners", ownersRouter);
app.use("/users", usersRouter);
app.use("/products", productsRouter);

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  next();
});


app.listen(3000,function(){
    console.log("Server started at http://localhost:3000");
});