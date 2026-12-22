"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { authenticatedFetch } from "@/lib/auth-api";
type Product = { _id: string; name: string; category: string; price: number; status: string; totalSales: number; ratingAverage: number; rejectionReason?: string | null; createdAt: string };
export default function SellerProductsPage() {
  const session = authClient.useSession(); const [products,setProducts]=useState<Product[]>([]); const [error,setError]=useState("");
  useEffect(()=>{if(!session.isPending&&session.data?.user) void authenticatedFetch("/products/seller/mine").then(async r=>{const body=await r.json() as {products?:Product[];message?:string};if(!r.ok)throw new Error(body.message);setProducts(body.products??[])}).catch(e=>setError(e instanceof Error?e.message:"Products could not load."));},[session.isPending,session.data?.user]);
  if(session.isPending)return <main className="container" style={{paddingBlock:40}}>Loading products…</main>;
  const role=(session.data?.user as {role?:string}|undefined)?.role;
  if(!session.data?.user||role!=="seller")return <main className="empty-page"><div><h1 style={{fontSize:"2.4rem"}}>Seller access required</h1><Link className="button" href="/become-seller">Apply to sell</Link></div></main>;
  return <main className="container" style={{paddingBlock:42}}><div className="application-top"><div><span className="eyebrow">Creator workspace</span><h1 style={{fontSize:"clamp(2rem,5vw,3rem)"}}>My products</h1></div><Link className="button" href="/dashboard/seller/products/add">Add product</Link></div>{error&&<p className="form-error">{error}</p>}{products.length?<div className="application-list">{products.map(p=><article className="application-card" key={p._id}><div className="application-top"><div><h2>{p.name}</h2><p>{p.category} · ${p.price.toFixed(2)} · {p.totalSales} sales · ★ {p.ratingAverage.toFixed(1)}</p></div><span className={`status-pill ${p.status}`}>{p.status}</span></div>{p.rejectionReason&&<p>Admin note: {p.rejectionReason}</p>}</article>)}</div>:!error&&<div className="empty-page" style={{minHeight:220}}><div><h2>No products yet</h2><Link className="button" href="/dashboard/seller/products/add">Add your first product</Link></div></div>}</main>;
}

