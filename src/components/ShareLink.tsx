"use client";

import { useSyncExternalStore } from "react";

interface ShareLinkProps {
  label: string;
  message: string;
}

const neverChanges = () => () => {};

/** Opens WhatsApp with a ready message and a link to this page. */
export function ShareLink({ label, message }: ShareLinkProps) {
  const pageUrl = useSyncExternalStore(
    neverChanges,
    () => window.location.href,
    () => "",
  );
  const text = encodeURIComponent(`${message} ${pageUrl}`.trim());
  return (
    <a
      href={`https://wa.me/?text=${text}`}
      target="_blank"
      rel="noreferrer"
      className="button button-secondary"
    >
      {label}
    </a>
  );
}
