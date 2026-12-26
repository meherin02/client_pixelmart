"use client";

import Link from "next/link";
import { Heart, Scale, Star } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { authJson } from "@/lib/auth-api";
import { money } from "@/lib/types";
import type { Product, Role } from "@/lib/types";
import { useMarketplace } from "./marketplace-context";
import { HoverLift } from "./reveal";

export function ProductCard({ product }: { product: Product }) {
  const { wishlist, toggleWishlist, compare, toggleCompare, setWishlist } = useMarketplace();
  const session = authClient.useSession();
  const user = session.data?.user as { role?: Role } | undefined;
  const saved = wishlist.includes(product._id);
  const comparing = compare.includes(product._id);
  const price = product.discountPrice ?? product.effectivePrice ?? product.price;
  const discount = product.discountPrice !== undefined && product.discountPrice < product.price
    ? Math.round((1 - product.discountPrice / product.price) * 100)
    : 0;

  async function onWishlist() {
    if (!user) {
      toggleWishlist(product._id);
      toast.info("Saved locally. Sign in as a buyer to keep your wishlist across devices.");
      return;
    }
    if (user.role !== "buyer") { toast.error("Only buyer accounts can save products to a wishlist."); return; }
    try {
      if (saved) {
        await authJson(`/profile/wishlist/${encodeURIComponent(product._id)}`, { method: "DELETE" });
        setWishlist(wishlist.filter((id) => id !== product._id));
        toast.success("Removed from your wishlist.");
      } else {
        await authJson(`/profile/wishlist/${encodeURIComponent(product._id)}`, { method: "POST" });
        setWishlist([...wishlist, product._id]);
        toast.success("Saved to your wishlist.");
      }
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not update wishlist."); }
  }

  function onCompare() {
    const added = toggleCompare(product._id);
    if (!added && !comparing) toast.error("You can compare up to 3 products at a time.");
    else toast.success(added ? "Added to comparison." : "Removed from comparison.");
  }

  return (
    <HoverLift className="product-card">
      <div className="product-media">
        <Link href={`/product/${encodeURIComponent(product._id)}`} aria-label={`View ${product.name}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={product.thumbnailUrl} alt={`${product.name} preview cover`} loading="lazy" />
        </Link>
        {discount > 0 && <span className="product-badge">−{discount}%</span>}
      </div>
      <div className="product-body">
        <div className="product-kicker">
          <span>{product.category}</span>
          <span className="product-rating"><Star size={12} style={{ display: "inline", verticalAlign: "-1px" }} /> {(product.ratingAverage ?? 0).toFixed(1)}</span>
        </div>
        <h3><Link href={`/product/${encodeURIComponent(product._id)}`}>{product.name}</Link></h3>
        <p className="product-desc">{product.shortDescription}</p>
        <div className="product-foot">
          <span className="product-seller">by {product.sellerName}</span>
          <span className="product-price">{product.discountPrice !== undefined && <s>{money(product.price)}</s>}{money(price)}</span>
        </div>
        <div className="card-actions">
          <Link className="button small" href={`/product/${encodeURIComponent(product._id)}`}>View details</Link>
          <button type="button" className="icon-button" onClick={() => void onWishlist()} aria-pressed={saved} aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`} title="Wishlist">
            <Heart size={16} fill={saved ? "currentColor" : "none"} />
          </button>
          <button type="button" className="icon-button" onClick={onCompare} aria-pressed={comparing} aria-label={comparing ? `Remove ${product.name} from comparison` : `Compare ${product.name}`} title="Compare (up to 3)">
            <Scale size={16} />
          </button>
        </div>
      </div>
    </HoverLift>
  );
}
