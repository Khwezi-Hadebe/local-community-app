/** Moderation: removes a route added by a passenger, and its reports. City routes are refused. */
import { closeDb, getDb } from "../src/lib/db/client";
import { removeCommunityRoute } from "../src/lib/routes/routeRepository";

const slug = process.argv[2];
if (!slug) throw new Error('Give the route slug, e.g. make remove-route SLUG="a-to-b-durban"');

try {
  const removed = await removeCommunityRoute(getDb(), slug);
  console.log(removed ? `Removed ${slug} and its reports.` : `No community route called ${slug}.`);
} finally {
  await closeDb();
}
