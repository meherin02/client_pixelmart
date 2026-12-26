"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useState } from "react";

export function SearchForm({ initial = "", placeholder = "Search templates, UI kits, code, creators…", compact = false }: { initial?: string; placeholder?: string; compact?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState(initial);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    router.push(`/explore${params.toString() ? `?${params.toString()}` : ""}`);
  }

  return (
    <form className="search-form" onSubmit={submit} role="search" style={compact ? { marginTop: 0, maxWidth: "100%" } : undefined}>
      <Search size={18} color="#6e7d85" aria-hidden="true" />
      <label htmlFor={compact ? "catalog-search" : "hero-search"} className="sr-only">Search digital products</label>
      <input id={compact ? "catalog-search" : "hero-search"} name="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} />
      <button className="button" type="submit">Search</button>
    </form>
  );
}
