const router = require("express").Router();
const Campground = require("../models/campground");
const { loadCampground, isLoggedIn, checkCampgroundOwnership } = require("../middleware");

function fields(body) {
    return Object.fromEntries(["name", "price", "image", "description"]
        .filter(key => typeof body?.[key] === "string")
        .map(key => [key, body[key]]));
}

router.param("id", loadCampground);
router.get("/", async (req, res) => {
    res.render("campgrounds/index", { campgrounds: await Campground.find({}) });
});
router.post("/", isLoggedIn, async (req, res) => {
    await Campground.create({
        ...fields(req.body), author: { id: req.user._id, username: req.user.username }
    });
    res.redirect("/campgrounds");
});
router.get("/new", isLoggedIn, (req, res) => res.render("campgrounds/new"));
router.get("/:id", async (req, res) => {
    await req.campground.populate("comments");
    res.render("campgrounds/show", { campground: req.campground });
});
const owner = [isLoggedIn, checkCampgroundOwnership];
router.get("/:id/edit", owner, (req, res) => {
    res.render("campgrounds/edit", { campground: req.campground });
});
router.put("/:id", owner, async (req, res) => {
    req.campground.set(fields(req.body?.campground));
    await req.campground.save();
    res.redirect("/campgrounds/" + req.campground.id);
});
router.delete("/:id", owner, async (req, res) => {
    await req.campground.deleteOne();
    res.redirect("/campgrounds");
});

module.exports = router;
