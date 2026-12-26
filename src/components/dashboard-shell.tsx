"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  BarChart3, Boxes, CreditCard, FileText, Home, LayoutDashboard, LogOut,
  Menu, Package, PlusCircle, ShoppingBag, Star, Store, UserRound, Users, Wallet, X,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import type { Role } from "@/lib/types";
import { Brand } from "./brand";

type NavItem = { href: string; label: string; icon: ReactNode };
const NAV: Record<Role, NavItem[]> = {
  buyer: [
    { href: "/dashboard/buyer", label: "Overview", icon: <LayoutDashboard size={17} /> },
    { href: "/dashboard/buyer/purchases", label: "My purchases", icon: <ShoppingBag size={17} /> },
    { href: "/dashboard/buyer/reviews", label: "My reviews", icon: <Star size={17} /> },
    { href: "/dashboard/buyer/profile", label: "Profile", icon: <UserRound size={17} /> },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: <LayoutDashboard size={17} /> },
    { href: "/dashboard/seller/products/add", label: "Add product", icon: <PlusCircle size={17} /> },
    { href: "/dashboard/seller/products", label: "My products", icon: <Package size={17} /> },
    { href: "/dashboard/seller/sales", label: "Sales", icon: <BarChart3 size={17} /> },
    { href: "/dashboard/seller/earnings", label: "Earnings", icon: <Wallet size={17} /> },
    { href: "/dashboard/seller/reviews", label: "Reviews", icon: <Star size={17} /> },
    { href: "/dashboard/seller/profile", label: "Profile", icon: <UserRound size={17} /> },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: <LayoutDashboard size={17} /> },
    { href: "/dashboard/admin/users", label: "User management", icon: <Users size={17} /> },
    { href: "/dashboard/admin/sellers", label: "Seller applications", icon: <Store size={17} /> },
    { href: "/dashboard/admin/products", label: "Product management", icon: <Boxes size={17} /> },
    { href: "/dashboard/admin/orders", label: "Orders", icon: <ShoppingBag size={17} /> },
    { href: "/dashboard/admin/payments", label: "Payments", icon: <CreditCard size={17} /> },
    { href: "/dashboard/admin/reviews", label: "Review moderation", icon: <Star size={17} /> },
  ],
};

export function DashboardShell({ children }: { children: ReactNode }) {
  const session = authClient.useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const user = session.data?.user as { name: string; email?: string; image?: string; role?: Role; accountStatus?: string } | undefined;
  const role = user?.role;

  useEffect(() => {
    if (session.isPending) return;
    if (!user) { router.replace(`/login?next=${encodeURIComponent(pathname)}`); return; }
    if (user.accountStatus === "blocked") {
      void authClient.signOut().then(() => {
        toast.error("Your account is blocked. Contact support for assistance.");
        router.replace("/unauthorized?reason=blocked");
      });
      return;
    }
    if (pathname === "/dashboard" && role) router.replace(`/dashboard/${role}`);
    if (role && pathname.startsWith("/dashboard/") && !pathname.startsWith(`/dashboard/${role}`)) {
      router.replace("/unauthorized");
    }
  }, [session.isPending, user, role, pathname, router]);

  async function logout() {
    await authClient.signOut();
    toast.success("Signed out.");
    router.replace("/");
    router.refresh();
  }

  if (session.isPending || !user || !role) {
    return <main className="loading-block" aria-busy="true" style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>Verifying your session…</main>;
  }

  const items = NAV[role];
  const active = items.find((item) => pathname === item.href || (item.href !== `/dashboard/${role}` && pathname.startsWith(`${item.href}/`))) ?? items[0];

  return (
    <div className="dash-shell">
      {open && <div onClick={() => setOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", zIndex: 55 }} aria-hidden="true" />}
      <aside className={`dash-sidebar ${open ? "is-open" : ""}`} aria-label="Dashboard navigation">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Brand />
          <button type="button" className="nav-toggle dash-sidebar-close" style={{ background: "transparent", color: "#fff", borderColor: "rgba(255,255,255,.2)" }} onClick={() => setOpen(false)} aria-label="Close navigation"><X size={18} /></button>
        </div>
        <span className="dash-nav-label">{role} workspace</span>
        <nav className="dash-nav">
          {items.map((item) => (
            <Link key={item.href} href={item.href} aria-current={active.href === item.href ? "page" : undefined} onClick={() => setOpen(false)}>
              {item.icon} {item.label}
            </Link>
          ))}
        </nav>
        <div style={{ marginTop: "auto", paddingTop: 20, borderTop: "1px solid rgba(255,255,255,.12)", display: "grid", gap: 6 }}>
          <Link href="/explore" className="dash-nav-link" style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", color: "#b4c6c5", fontSize: "0.88rem" }}><Home size={16} /> View marketplace</Link>
          <Link href="/profile" style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", color: "#b4c6c5", fontSize: "0.88rem" }}><FileText size={16} /> Account profile</Link>
        </div>
      </aside>

      <div className="dash-main">
        <header className="dash-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button type="button" className="icon-button dash-mobile-toggle" onClick={() => setOpen(true)} aria-label="Open dashboard navigation"><Menu size={19} /></button>
            <div><span className="eyebrow">{role} dashboard</span><strong style={{ fontFamily: "var(--font-display)", display: "block", lineHeight: 1.2 }}>{active.label}</strong></div>
          </div>
          <div className="dash-user">
            <div style={{ textAlign: "right", lineHeight: 1.3 }}>
              <strong style={{ display: "block", fontSize: "0.9rem" }}>{user.name}</strong>
              <span className="optional" style={{ display: "block" }}>{user.email}</span>
            </div>
            {user.image ? <img className="avatar" src={user.image} alt={user.name} /> : <span className="avatar" aria-hidden="true">{user.name.slice(0, 2).toUpperCase()}</span>}
            <button type="button" className="button small secondary" onClick={() => void logout()}><LogOut size={15} /> Logout</button>
          </div>
        </header>
        <div className="dash-content">{children}</div>
      </div>
    </div>
  );
}
