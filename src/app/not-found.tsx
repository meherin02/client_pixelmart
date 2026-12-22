import Link from "next/link";

export default function NotFound() {
  return <main className="empty-page"><div><span className="eyebrow">404 · Page not found</span><h1 style={{ fontSize: "3rem" }}>Looks like this page wandered off.</h1><p>Try the marketplace to find what you were looking for.</p><Link className="button" href="/explore">Explore products</Link></div></main>;
}

