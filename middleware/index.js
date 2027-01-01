const Campground = require("../models/campground");
const Comment = require("../models/comment");

function isLoggedIn(req, res, next) {
    if (req.isAuthenticated()) return next();
    req.flash("error", "Please log in first");
    res.redirect("/login");
}

async function loadCampground(req, res, next, id) {
    if (!/^[a-f0-9]{24}$/i.test(id)) return res.sendStatus(404);
    req.campground = await Campground.findById(id);
    if (!req.campground) return res.sendStatus(404);
    next();
}

function checkCampgroundOwnership(req, res, next) {
    if (!req.campground.author?.id?.equals(req.user._id)) return res.sendStatus(403);
    next();
}

async function checkCommentOwnership(req, res, next) {
    const id = req.params.comment_id;
    if (!/^[a-f0-9]{24}$/i.test(id) || !req.campground.comments.some(ref => ref.equals(id))) {
        return res.sendStatus(404);
    }
    req.comment = await Comment.findById(id);
    if (!req.comment) return res.sendStatus(404);
    if (!req.comment.author?.id?.equals(req.user._id)) return res.sendStatus(403);
    next();
}

module.exports = { isLoggedIn, loadCampground, checkCampgroundOwnership, checkCommentOwnership };
