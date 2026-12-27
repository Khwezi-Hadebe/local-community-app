import type { Db } from "mongodb";
import { fareReportsCollection, routesCollection } from "./db/collections";

/**
 * Deletes everything linked to a device. Routes it added stay, because others may have reported
 * fares on them, but they no longer point to the device.
 */
export async function deleteDeviceData(db: Db, deviceHash: string): Promise<number> {
  const { deletedCount } = await fareReportsCollection(db).deleteMany({ deviceHash });
  await routesCollection(db).updateMany({ createdBy: deviceHash }, { $unset: { createdBy: "" } });
  return deletedCount;
}
