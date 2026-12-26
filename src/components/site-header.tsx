"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import type { Role } from "@/lib/types";
import { Brand } from "./brand";

export function SiteHeader() {
  const session = authClient.useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const user = session.data?.user as { name?: string; role?: Role; accountStatus?: string } | undefined;
  const role = user?.role;
  const dashboardHref = role ? `/dashboard/${role}` : "/dashboard";

  async function logout() {
    await authClient.signOut();
    toast.success("Signed out. See you soon!");
    setOpen(false);
    router.replace("/");
    router.refresh();
  }

  const nav = [
    { href: "/", label: "Home" },
    { href: "/explore", label: "Explore Products" },
    { href: "/become-seller", label: "Become a Seller" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <header className="site-header">
      <nav className={`container nav-row ${open ? "is-open" : ""}`} aria-label="Main navigation">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Brand />
          <button className="nav-toggle" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        <div className="nav-links">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined} onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
        </div>
        <div className="nav-actions">
          {session.isPending ? (
            <span className="text-muted" style={{ fontSize: 13 }}>Checking…</span>
          ) : user ? (
            <>
              <Link href={dashboardHref} className="button small" onClick={() => setOpen(false)}>
                <LayoutDashboard size={15} /> Dashboard
              </Link>
              <button type="button" className="button small secondary" onClick={() => void logout()}>Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" className="button small secondary" onClick={() => setOpen(false)}>Login</Link>
              <Link href="/register" className="button small" onClick={() => setOpen(false)}>Register</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
