/**
 * Bar chart: number of applications sent in each of the last 6 months.
 */
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatMonth } from '../../utils/dates';
import ChartTooltip from './ChartTooltip';

const AXIS_TEXT = { fontSize: 12, fill: '#64748b' };

export default function MonthlyChart({ monthly }) {
  const data = monthly.map(({ month, count }) => ({ label: formatMonth(month), count }));

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="label" tick={AXIS_TEXT} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
          <YAxis allowDecimals={false} tick={AXIS_TEXT} tickLine={false} axisLine={false} />
          <Tooltip
            cursor={{ fill: '#eef2ff' }}
            content={
              <ChartTooltip formatter={(item) => `${item.value} application${item.value === 1 ? '' : 's'}`} />
            }
          />
          <Bar
            dataKey="count"
            name="Applications"
            fill="#4f46e5"
            radius={[4, 4, 0, 0]}
            maxBarSize={36}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
