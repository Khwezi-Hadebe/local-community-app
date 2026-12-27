"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { sendSavedReports } from "@/lib/client/offlineReports";
import styles from "./OfflineSupport.module.css";

const NOTICE_MS = 6_000;

/** Registers the service worker, keeps visited pages for offline use and sends saved reports. */
export function OfflineSupport() {
  const t = useTranslations("Report");
  const pathname = usePathname();
  const router = useRouter();
  const [showNotice, setShowNotice] = useState(false);

  useEffect(() => {
    // In development the cache would hide code changes.
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(console.error);
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    // Links inside the app do not load a full page, so the worker is told what to save.
    navigator.serviceWorker.ready.then(({ active }) =>
      active?.postMessage({ type: "SAVE_PAGE", path: pathname }),
    );
  }, [pathname]);

  useEffect(() => {
    async function sync() {
      if ((await sendSavedReports()) === 0) return;
      setShowNotice(true);
      setTimeout(() => setShowNotice(false), NOTICE_MS);
      router.refresh();
    }
    void sync();
    window.addEventListener("online", sync);
    return () => window.removeEventListener("online", sync);
  }, [router]);

  return (
    <div role="status" className={styles.region}>
      {showNotice && <p className={styles.notice}>{t("synced")}</p>}
    </div>
  );
}
