import type { ReactNode } from "react";

interface NoticeProps {
  heading: string;
  text: string;
  children?: ReactNode;
}

/** A full-page message: not found, error or offline. */
export function Notice({ heading, text, children }: NoticeProps) {
  return (
    <section className="card stack">
      <h1 className="page-title">{heading}</h1>
      <p>{text}</p>
      {children}
    </section>
  );
}
