"use client";

import Link from "next/link";
import { useRoleGuard, useDashboardFetch } from "@/features/dashboard/use-dashboard-data";
import { DashHead } from "@/features/dashboard/ui";
import { ProfileForm } from "@/features/profile/profile-form";
import type { Product } from "@/lib/types";

export default function SellerProfilePage() {
  const { pending, allowed, user } = useRoleGuard("seller");
  const sellerId = user?.id;
  const { data } = useDashboardFetch<{ products: Product[] }>("/products/seller/mine", allowed);
  const approved = (data?.products ?? []).filter((p) => p.status === "approved");
  if (pending || !allowed) return null;
  return (
    <>
      <DashHead eyebrow="Creator workspace" title="Storefront & profile" subtitle="Your public creator page displays approved listings and your bio." />
      <ProfileForm roleTitle="Seller" />
      <div className="dash-panel" style={{ marginTop: 24 }}>
        <div className="card-top"><h3>Public storefront</h3>{sellerId && <Link className="button small secondary" href={`/creators/${encodeURIComponent(sellerId)}`}>View public profile →</Link>}</div>
        <p className="text-muted" style={{ marginTop: 8 }}>{approved.length} approved {approved.length === 1 ? "product" : "products"} visible to buyers.</p>
      </div>
    </>
  );
}
