# Deployment guide

This guide puts the app on [Vercel](https://vercel.com) with a [MongoDB Atlas](https://www.mongodb.com/atlas) database. Both have a free tier that should be enough for a pilot with 10 to 20 people. Nothing here has been deployed yet, and menu names on both sites may have changed.

## 1. Create the database (Atlas)

1. Create an account, a project and a free (M0) cluster. Pick the region closest to South Africa that the free tier offers, and write it down for step 3.
2. Under Database Access, add a user for the app. Generate a long password. Give it `readWrite` on the `local_community_app` database only, not the admin role.
3. Under Network Access, allow connections. Vercel's functions do not have a fixed IP address on the free plan, so the usual choice is `0.0.0.0/0`. That means the password is the only lock: keep it long, and never commit it. Paid plans on both sides offer tighter options.
4. Copy the `mongodb+srv://` connection string and put the password in it.

## 2. Load the routes from your laptop

```bash
make download      # if data/raw/taxi-routes.geojson is not there yet
MONGODB_URI='mongodb+srv://...' MONGODB_DB=local_community_app make load
```

Variables set on the command line win over `.env`. The command also creates the indexes, including the unique one that stops repeated reports, so do not skip it. It is safe to run again. Do not run `make demo` against Atlas.

## 3. Deploy the app (Vercel)

1. Push the repository to GitHub, then import it in Vercel. It detects Next.js, so the build settings stay as they are.
2. Set the Node.js version to 22.x.
3. Add these environment variables for Production:

   | Name                 | Value                                                                     |
   | -------------------- | ------------------------------------------------------------------------- |
   | `MONGODB_URI`        | the Atlas connection string                                               |
   | `MONGODB_DB`         | `local_community_app`                                                     |
   | `DEVICE_HASH_SECRET` | a new value from `openssl rand -hex 32`, different from the one in `.env` |

4. Set the function region to the one closest to the Atlas region. Each page makes a few database calls, so the distance between the app and the database matters more than the distance to the phone.
5. Deploy.

Do not change `DEVICE_HASH_SECRET` after launch. It would make every phone look new, and people could no longer delete their old reports.

Preview deployments should not use the production database. Leave their variables empty, or give them a different `MONGODB_DB`.

## 4. Check it

- [ ] `https://<your-app>/api/health` answers `{"status":"ok"}`
- [ ] `/` goes to isiZulu or English, depending on the phone's language
- [ ] A search for Khayelitsha to Bellville shows routes, and there is no demo banner
- [ ] Send one report from your phone, see it appear, then delete it on the "About and privacy" page
- [ ] Install it: "Add to Home screen" in Chrome on Android, or Share and then "Add to Home Screen" in Safari on iPhone
- [ ] Open a route, switch on flight mode, reopen the app and check that the route still shows

Offline mode and installing need HTTPS. Vercel provides it.

## 5. While it is running

- `MONGODB_URI='...' make stats` prints usage counts.
- `MONGODB_URI='...' make remove-route SLUG="..."` removes an unsuitable route that a passenger added. The slug is the last part of the route's address.
- The free Atlas tier has no automatic backups. Once a week, export the data with [`mongodump`](https://www.mongodb.com/docs/database-tools/mongodump/).
- Atlas pauses free clusters that have had no connections for a while. Resume it in the Atlas console.
- To undo a bad release, promote the previous deployment in Vercel.

## Known limits

- The daily limits are counted per phone, using a cookie. Someone who clears their cookies starts again. That is fine for a small group; before a public launch, add rate limiting per IP address (Vercel's firewall can do this).
- Privacy: the app stores no names, numbers or locations, but the hashed device id is still a kind of identifier. If the database is outside South Africa, read section 72 of POPIA (transfers across borders) before going beyond a pilot.
