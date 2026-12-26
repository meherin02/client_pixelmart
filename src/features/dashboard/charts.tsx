"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { moneyFromCents } from "@/lib/types";

type MonthRow = { month: string; [key: string]: string | number };

export function MonthlyBarChart({
  data,
  series,
  money = true,
}: {
  data: MonthRow[];
  series: Array<{ key: string; label: string; color: string; money?: boolean }>;
  money?: boolean;
}) {
  if (!data.length) return <p className="text-muted" style={{ paddingBlock: 24 }}>No data yet — charts populate from verified database records.</p>;
  const seriesMoney = (key: string) => series.find((s) => s.key === key)?.money ?? money;
  return (
    <div style={{ width: "100%", height: 280 }} role="img" aria-label="Monthly statistics chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2ded4" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#5c6c76" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#5c6c76" }} axisLine={false} tickLine={false} tickFormatter={(v: number) => money ? `$${Math.round(v / 100)}` : String(v)} />
          <Tooltip formatter={(value, name, item) => {
            const key = String(item?.dataKey ?? "");
            return [seriesMoney(key) ? moneyFromCents(Number(value)) : String(value), String(name)];
          }} contentStyle={{ borderRadius: 10, border: "1px solid #e2ded4", fontSize: 13 }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {series.map((s) => <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color} radius={[5, 5, 0, 0]} maxBarSize={34} />)}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
