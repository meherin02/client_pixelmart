"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authJson } from "@/lib/auth-api";
import { formatDate } from "@/lib/types";
import { useRoleGuard, useDashboardFetch } from "@/features/dashboard/use-dashboard-data";
import { DashEmpty, DashHead } from "@/features/dashboard/ui";
import type { AccountStatus, Pagination, Role } from "@/lib/types";

type UserRow = { _id: string; name: string; email: string; image?: string; role: Role; accountStatus: AccountStatus; createdAt: string };
type UserDetail = { user: UserRow & { phone?: string; bio?: string }; application: unknown; productCount: number; purchases: { orders: number; spentCents: number } };

export default function AdminUsersPage() {
  const { pending, allowed, user: admin } = useRoleGuard("admin");
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const query = new URLSearchParams({ page: String(page), limit: "20" });
  if (q.trim()) query.set("q", q.trim());
  if (role) query.set("role", role);
  if (status) query.set("status", status);
  const { data, error, loading, reload } = useDashboardFetch<{ users: UserRow[]; pagination: Pagination }>(`/dashboard/admin/users?${query.toString()}`, allowed, [q, role, status, page]);
  const [detail, setDetail] = useState<UserDetail | null>(null);
  const [busyId, setBusyId] = useState("");

  async function changeRole(target: UserRow, next: Role) {
    setBusyId(target._id);
    try {
      await authJson(`/dashboard/admin/users/${encodeURIComponent(target._id)}/role`, { method: "PATCH", body: JSON.stringify({ role: next }) });
      toast.success(`${target.name} is now a ${next}.`);
      reload(); if (detail?.user._id === target._id) setDetail(null);
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Role change failed."); }
    finally { setBusyId(""); }
  }

  async function changeStatus(target: UserRow, next: AccountStatus) {
    setBusyId(target._id);
    try {
      await authJson(`/dashboard/admin/users/${encodeURIComponent(target._id)}/status`, { method: "PATCH", body: JSON.stringify({ accountStatus: next }) });
      toast.success(next === "blocked" ? `${target.name} blocked.` : `${target.name} unblocked.`);
      reload(); if (detail?.user._id === target._id) setDetail(null);
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Status change failed."); }
    finally { setBusyId(""); }
  }

  async function openDetail(target: UserRow) {
    try { setDetail(await authJson<UserDetail>(`/dashboard/admin/users/${encodeURIComponent(target._id)}`)); }
    catch (cause) { toast.error(cause instanceof Error ? cause.message : "Could not load user details."); }
  }

  if (pending || !allowed) return null;
  const users = data?.users ?? [];
  return (
    <>
      <DashHead eyebrow="Platform administration" title="User management" subtitle="Manage roles among buyer, seller, and admin. Blocked users lose all authenticated access." />
      <div className="catalog-bar">
        <form className="search-form" onSubmit={(e) => { e.preventDefault(); setPage(1); }} style={{ marginTop: 0, maxWidth: 380 }}>
          <label htmlFor="user-search" className="sr-only">Search users</label>
          <input id="user-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email…" />
          <button className="button small" type="submit">Search</button>
        </form>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <select aria-label="Filter by role" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} style={{ minHeight: 40, borderRadius: 10, border: "1px solid var(--line)", padding: "0 10px" }}>
            <option value="">All roles</option><option value="buyer">Buyer</option><option value="seller">Seller</option><option value="admin">Admin</option>
          </select>
          <select aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} style={{ minHeight: 40, borderRadius: 10, border: "1px solid var(--line)", padding: "0 10px" }}>
            <option value="">All statuses</option><option value="active">Active</option><option value="blocked">Blocked</option>
          </select>
        </div>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <p className="loading-block" aria-busy="true">Loading users…</p>
        : !users.length ? <DashEmpty title="No matching users" description="Try clearing your search or filters." />
          : <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Registered</th><th>Actions</th></tr></thead>
              <tbody>{users.map((u) => (
                <tr key={u._id}>
                  <td><strong>{u.name}</strong>{u._id === admin?.id && <span className="optional"> (you)</span>}</td>
                  <td>{u.email}</td>
                  <td><select aria-label={`Role for ${u.name}`} value={u.role} disabled={busyId === u._id} onChange={(e) => void changeRole(u, e.target.value as Role)} style={{ borderRadius: 8, border: "1px solid var(--line)", padding: "5px 8px", background: "#fff" }}>
                    <option value="buyer">buyer</option><option value="seller">seller</option><option value="admin">admin</option>
                  </select></td>
                  <td><span className={`pill ${u.accountStatus}`}>{u.accountStatus}</span></td>
                  <td>{formatDate(u.createdAt)}</td>
                  <td><div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <button type="button" className="button small secondary" onClick={() => void openDetail(u)}>View</button>
                    <button type="button" className={`button small ${u.accountStatus === "blocked" ? "" : "danger"}`} disabled={busyId === u._id} onClick={() => void changeStatus(u, u.accountStatus === "blocked" ? "active" : "blocked")}>
                      {u.accountStatus === "blocked" ? "Unblock" : "Block"}
                    </button>
                  </div></td>
                </tr>
              ))}</tbody>
            </table>
          </div>}
      {data && data.pagination.totalPages > 1 && <nav className="pagination" aria-label="User pages">
        <button className="button small secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>← Previous</button>
        <span>Page {data.pagination.page} of {data.pagination.totalPages}</span>
        <button className="button small secondary" disabled={page >= data.pagination.totalPages} onClick={() => setPage((p) => p + 1)}>Next →</button>
      </nav>}
      {detail && (
        <div className="card" style={{ marginTop: 24, maxWidth: 640 }}>
          <div className="card-top"><h3>Account details</h3><button type="button" className="button small secondary" onClick={() => setDetail(null)}>Close</button></div>
          <div className="meta-list">
            <div><span>Name</span><strong>{detail.user.name}</strong></div>
            <div><span>Email</span><strong>{detail.user.email}</strong></div>
            <div><span>Role</span><span className={`pill ${detail.user.role}`}>{detail.user.role}</span></div>
            <div><span>Status</span><span className={`pill ${detail.user.accountStatus}`}>{detail.user.accountStatus}</span></div>
            <div><span>Phone</span><strong>{detail.user.phone || "—"}</strong></div>
            <div><span>Bio</span><strong>{detail.user.bio || "—"}</strong></div>
            <div><span>Products listed</span><strong>{detail.productCount}</strong></div>
            <div><span>Paid purchases</span><strong>{detail.purchases.orders}</strong></div>
          </div>
        </div>
      )}
    </>
  );
}
