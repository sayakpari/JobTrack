/**
 * Donut chart: how applications are split across statuses.
 * The legend lists every status with its count and share as text,
 * so the chart never relies on color alone.
 */
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { JOB_STATUSES, STATUS_STYLES } from '../../constants/jobOptions';
import ChartTooltip from './ChartTooltip';

export default function StatusChart({ byStatus, total }) {
  const data = JOB_STATUSES.map((status) => ({ name: status, value: byStatus[status] ?? 0 }));
  const percentage = (value) => (total ? Math.round((value / total) * 100) : 0);

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-48 w-48 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="68%"
              outerRadius="100%"
              paddingAngle={total ? 2 : 0}
              stroke="#ffffff"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={STATUS_STYLES[entry.name].color} />
              ))}
            </Pie>
            <Tooltip
              content={<ChartTooltip formatter={(item) => `${item.value} (${percentage(item.value)}%)`} />}
            />
          </PieChart>
        </ResponsiveContainer>
        {/* Total in the middle of the donut */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-slate-900 tabular-nums">{total}</span>
          <span className="text-xs text-slate-500">total</span>
        </div>
      </div>

      <ul className="w-full space-y-2.5">
        {data.map(({ name, value }) => (
          <li key={name} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-slate-700">
              <span className={`size-2.5 rounded-full ${STATUS_STYLES[name].dot}`} aria-hidden="true" />
              {name}
            </span>
            <span className="text-slate-900 tabular-nums">
              <span className="font-semibold">{value}</span>
              <span className="ml-1.5 text-slate-500">{percentage(value)}%</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
