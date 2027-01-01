const router = require("express").Router({ mergeParams: true });
const Comment = require("../models/comment");
const { loadCampground, isLoggedIn, checkCommentOwnership } = require("../middleware");

router.use(isLoggedIn);
router.use((req, res, next) => loadCampground(req, res, next, req.params.id));
router.get("/new", (req, res) => res.render("comments/new", { campground: req.campground }));
router.post("/", async (req, res) => {
    const text = req.body?.comment?.text;
    if (typeof text !== "string" || !text.trim()) return res.sendStatus(400);
    const comment = await Comment.create({
        text, author: { id: req.user._id, username: req.user.username }
    });
    req.campground.comments.push(comment._id);
    await req.campground.save();
    req.flash("success", "Successfully added comment");
    res.redirect("/campgrounds/" + req.campground.id);
});
router.get("/:comment_id/edit", checkCommentOwnership, (req, res) => {
    res.render("comments/edit", { campground_id: req.params.id, comment: req.comment });
});
router.put("/:comment_id", checkCommentOwnership, async (req, res) => {
    const text = req.body?.comment?.text;
    if (typeof text !== "string" || !text.trim()) return res.sendStatus(400);
    req.comment.text = text;
    await req.comment.save();
    res.redirect("/campgrounds/" + req.campground.id);
});
router.delete("/:comment_id", checkCommentOwnership, async (req, res) => {
    req.campground.comments.pull(req.comment._id);
    await req.campground.save();
    await req.comment.deleteOne();
    req.flash("success", "Comment deleted");
    res.redirect("/campgrounds/" + req.campground.id);
});

module.exports = router;
