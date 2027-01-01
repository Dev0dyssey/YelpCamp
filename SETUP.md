# Local setup

Use Node.js 22 or later and a local MongoDB database. Run `npm ci`, then set the following environment variables before `npm start`.

- `SESSION_SECRET` must be random and at least 32 characters long. Generate it with `openssl rand -hex 32`. Replacing it invalidates existing sessions.
- `DATABASEURL` overrides the local MongoDB default.
- Set `PORT` and `IP` for your local listener, for example `3000` and `127.0.0.1`.

This is a learning project. Use sample data. Before deployment, configure HTTPS, a persistent session store, CSRF protection and access controls.
