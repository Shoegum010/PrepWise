import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useHydrated } from "@/lib/store";

function percent(value: unknown) {
  const number = typeof value === "number" ? value : Number(value ?? 0);
  return `${Number.isFinite(number) ? Math.round(number) : 0}%`;
}

export function AccuracyChart({ data }: { data: { label: string; accuracy: number }[] }) {
  const hydrated = useHydrated();
  if (!hydrated || data.length === 0) {
    return (
      <div className="grid h-64 place-items-center rounded-3xl border border-dashed border-line px-6 text-center text-sm text-muted">
        {data.length === 0 ? "Submit a paper to plot accuracy over time." : "Preparing the chart"}
      </div>
    );
  }
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 12, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-line)" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: "var(--color-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 100]} tick={{ fill: "var(--color-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip formatter={(value) => [percent(value), "Accuracy"]} />
          <Line type="monotone" dataKey="accuracy" stroke="var(--color-navy)" strokeWidth={2} dot={{ r: 3, fill: "var(--color-navy)" }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SubjectChart({ data }: { data: { label: string; accuracy: number }[] }) {
  const hydrated = useHydrated();
  const height = Math.max(220, data.length * 48);
  if (!hydrated || data.length === 0) {
    return (
      <div className="grid h-64 place-items-center rounded-3xl border border-dashed border-line px-6 text-center text-sm text-muted">
        {data.length === 0 ? "Subject bars appear after you answer questions." : "Preparing the chart"}
      </div>
    );
  }
  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-line)" horizontal={false} />
          <XAxis type="number" domain={[0, 100]} tick={{ fill: "var(--color-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="label"
            width={128}
            tick={{ fill: "var(--color-ink)", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip formatter={(value) => [percent(value), "Accuracy"]} />
          <Bar dataKey="accuracy" fill="var(--color-navy)" radius={[0, 6, 6, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
