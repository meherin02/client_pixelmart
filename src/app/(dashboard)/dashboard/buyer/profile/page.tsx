"use client";

import { useRoleGuard } from "@/features/dashboard/use-dashboard-data";
import { DashHead } from "@/features/dashboard/ui";
import { ProfileForm } from "@/features/profile/profile-form";

export default function BuyerProfilePage() {
  const { pending, allowed } = useRoleGuard("buyer");
  if (pending || !allowed) return null;
  return <><DashHead eyebrow="Buyer workspace" title="Profile" subtitle="Update your personal details. Your role and account status are read-only." /><ProfileForm roleTitle="Buyer" /></>;
}
