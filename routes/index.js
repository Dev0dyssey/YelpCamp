var express = require("express");
var router  = express.Router();
var passport = require("passport");
var User = require("../models/user");

//Root route
router.get("/", function(req, res){
   res.render("landing"); 
});

//Show register form
router.get("/register", function(req, res){
    res.render("register");
});

//Handle sign up logic
router.post("/register", async (req, res, next) => {
    const { username, password } = req.body || {};
    if (typeof username !== "string" || typeof password !== "string" || !username.trim() || !password) {
        return res.status(400).send("Username and password required");
    }
    let user;
    try {
        user = await User.register(new User({ username: username.trim() }), password);
    } catch (err) {
        if (err.name !== "UserExistsError" && err.code !== 11000) return next(err);
        req.flash("error", "Username is unavailable");
        return res.redirect("/register");
    }
    req.login(user, err => {
        if (err) return next(err);
        req.flash("success", "Welcome " + user.username);
        res.redirect("/campgrounds");
    });
});

router.get("/login", function(req, res){
    res.render("login");
});

//Handling logic
router.post("/login", passport.authenticate("local", 
    {
        successRedirect: "/campgrounds",
        failureRedirect: "/login"
    }), function(req, res){
});

//Logout route
router.post("/logout", function(req, res, next){
    req.logout(function(err) {
        if (err) return next(err);
        req.flash("success", "Logged you out!");
        res.redirect("/campgrounds");
    });
})

module.exports = router;