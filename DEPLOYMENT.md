# PrepPath deployment

Deploy when the checkout contains the React source, question bank, public figures, Node server, package.json and package-lock.json. The configuration files alone cannot run the app.

## Run locally

Use Node.js 22.16 or newer with npm. Start MongoDB on localhost port 27017 or use a private Atlas connection string.

```sh
cp -n .env.example .env
npm ci
npm run build
npm start
```

Visit http://localhost:3000 and http://localhost:3000/api/health. The health endpoint should return `{"ok":true}`. For hot reload, keep that Node process running and use `npm run dev` in a second terminal. Vite proxies API requests to port 3000.

## Connect an existing MongoDB Atlas cluster

1. In Atlas Database Access, create a separate database user with `readWrite` on the `preppath` database. This can use the same cluster as other apps. Keep other databases and collections separate.
2. Allow the API service's outbound IPs in Atlas Network Access. For local work, also allow your development machine's IP.
3. Copy the driver URI from Atlas Connect. Replace the password placeholder, URL-encoding reserved characters. Store the URI as `MONGODB_URI` only on the server. Keep `MONGODB_DB=preppath`.
4. Rotate any previously disclosed password in Atlas and update each service that still uses it. Keep private values out of Git, frontend variables and screenshots.

The server uses `preppath_users` for profiles and progress, and `preppath_sessions` for expiring sessions. Use one persistent MongoDB database for the API. Local progress and accounts do not automatically migrate when the URI changes.

## Render API

Create a Render Blueprint using render.yaml, or set up a Node web service with the same commands. Supply `MONGODB_URI` through the Render secret settings. Render provides the PORT. Wait for `/api/health` to return HTTP 200 and record your exact Render hostname.

## Vercel frontend

In vercel.json replace only `replace-with-your-render-host.invalid` with the API hostname assigned to you by Render. Keep the HTTPS scheme and the `/api/:path*` suffix. Commit that edit and import the repository into Vercel as a Vite project. Use `npm run build` with output directory `dist`. No database secret is required on Vercel.

The rewrite forwards API requests from the same origin as the browser app. This is needed for the HTTP-only session cookie. Check `/api/health` on the Vercel domain, sign up, save a mock, reload and log in again. Verify that the previous attempt and bookmarks remain visible.

## Verification

Use `npm test` for question-bank, timing and scoring checks. Run browser tests against an isolated local database with Chromium available. The account tests create test accounts. For example, with a local MongoDB service and the frontend already built, run the following in one terminal.

```sh
MONGODB_URI=mongodb://127.0.0.1:27017 MONGODB_DB=preppath_test PORT=3100 npm start
```

Then run these in another terminal.

```sh
TEST_URL=http://127.0.0.1:3100 npm run e2e
TEST_URL=http://127.0.0.1:3100 npm run test:accounts
npm run offline
npm run check:offline
```

The standalone HTML uses browser storage in guest mode. Account login and sync need the Node API.
