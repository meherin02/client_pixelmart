"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { apiGet } from "@/lib/api";
import { useMarketplace } from "@/components/marketplace-context";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import type { Product, Role } from "@/lib/types";

export default function PublicLayout({ children }: { children: ReactNode }) {
  const session = authClient.useSession();
  const router = useRouter();
  const { setWishlist } = useMarketplace();
  const user = session.data?.user as { role?: Role; accountStatus?: string } | undefined;

  useEffect(() => {
    if (session.isPending) return;
    if (user?.accountStatus === "blocked") {
      void authClient.signOut().then(() => {
        toast.error("Your account is blocked. Contact support for assistance.");
        router.replace("/unauthorized?reason=blocked");
      });
    }
  }, [session.isPending, user?.accountStatus, router]);

  useEffect(() => {
    if (session.isPending || user?.role !== "buyer") return;
    void apiGet<{ products: Product[] }>("/profile/wishlist")
      .then((res) => setWishlist(res.products.map((p) => p._id)))
      .catch(() => undefined);
  }, [session.isPending, user?.role, setWishlist]);

  return (
    <div className="shell">
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}
