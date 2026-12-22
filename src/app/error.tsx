"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="empty-page" role="alert"><div><span className="eyebrow">Something went wrong</span><h1 style={{ fontSize: "2.6rem" }}>Let’s try that again.</h1><p>The page hit an unexpected problem.</p><button className="button" onClick={reset}>Retry</button></div></main>;
}

