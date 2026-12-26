import Link from "next/link";
import type { ReactNode } from "react";

export function DashHead({ eyebrow, title, subtitle, action }: { eyebrow: string; title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="dash-page-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
      <div><span className="eyebrow">{eyebrow}</span><h1 style={{ fontSize: "clamp(1.8rem, 4vw, 2.5rem)", marginTop: 8 }}>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
      {action}
    </div>
  );
}

export function StatGrid({ items }: { items: Array<{ label: string; value: ReactNode }> }) {
  return (
    <div className="dash-stats">
      {items.map((item) => (
        <article className="dash-stat" key={item.label}><span>{item.label}</span><strong>{item.value}</strong></article>
      ))}
    </div>
  );
}

export function DashEmpty({ title, description, href, linkText }: { title: string; description?: string; href?: string; linkText?: string }) {
  return (
    <div className="empty-state"><h3>{title}</h3>{description && <p>{description}</p>}{href && <Link className="button" href={href}>{linkText ?? "Explore"}</Link>}</div>
  );
}
