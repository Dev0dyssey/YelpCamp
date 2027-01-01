const test = require("node:test");
const assert = require("node:assert/strict");
process.env.SESSION_SECRET = require("node:crypto").randomBytes(32).toString("hex");
const app = require("./app");
const User = require("./models/user");

test("registration, login session and logout", async t => {
    const server = app.listen(0, "127.0.0.1");
    await require("node:events").once(server, "listening");
    t.after(() => server.close());
    const base = "http://127.0.0.1:" + server.address().port;
    const get = (path, options = {}) => fetch(base + path, { redirect: "manual", ...options });
    const protectedPage = "/campgrounds/new";
    assert.equal((await get(protectedPage)).status, 302);
    assert.equal((await get("/login")).status, 200);
    assert.equal((await get("/register")).status, 200);
    const user = new User({ username: "tester" });
    const password = "example-password";
    await user.setPassword(password);
    assert.equal((await user.authenticate(password)).user.username, "tester");
    assert.equal((await user.authenticate("invalid")).user, false);
    t.mock.method(User, "register", async () => user);
    t.mock.method(User, "findByUsername", async () => user);
    const registered = await get("/register", {
        method: "POST", body: new URLSearchParams({ username: user.username, password })
    });
    assert.equal(registered.status, 302);
    const cookie = registered.headers.get("set-cookie").split(";")[0];
    assert.equal((await get(protectedPage, { headers: { cookie } })).status, 200);
    const logout = await get("/logout", { method: "POST", headers: { cookie } });
    assert.equal(logout.status, 302);
    assert.equal((await get(protectedPage, { headers: { cookie } })).status, 302);
});
