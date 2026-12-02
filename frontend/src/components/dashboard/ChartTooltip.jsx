/**
 * Custom hover tooltip shared by the dashboard charts, so both look the same.
 * Recharts passes `active` and `payload` automatically.
 */
export default function ChartTooltip({ active, payload, label, formatter = (item) => item.value }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      <p className="font-medium text-slate-500">{label ?? item.name}</p>
      <p className="mt-0.5 font-semibold text-slate-900">{formatter(item)}</p>
    </div>
  );
}
