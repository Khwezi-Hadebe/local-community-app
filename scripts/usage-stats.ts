/** Prints how much the app has been used. Reads only counts, never individual reports. */
import { closeDb, getDb } from "../src/lib/db/client";
import { getUsageStats } from "../src/lib/usageStats";

try {
  const db = getDb();
  const stats = await getUsageStats(db);
  console.log(`Database: ${db.databaseName}`);
  console.log(`Reports: ${stats.reports}`);
  console.log(
    `Phones that reported: ${stats.phones} (${stats.returningPhones} on two or more days)`,
  );
  console.log(`Routes with a fare: ${stats.routesWithFares}`);
  console.log(`Routes added by passengers: ${stats.communityRoutes}`);
  console.log(
    `Reports in isiZulu / English: ${stats.reportsByLanguage.zu ?? 0} / ${stats.reportsByLanguage.en ?? 0}`,
  );
} finally {
  await closeDb();
}
