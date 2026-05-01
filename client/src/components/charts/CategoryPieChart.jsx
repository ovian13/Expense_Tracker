import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const CATEGORY_COLORS = {
  FOOD: '#f97316',
  TRANSPORT: '#3b82f6',
  SHOPPING: '#ec4899',
  HEALTH: '#10b981',
  ENTERTAINMENT: '#8b5cf6',
  UTILITIES: '#f59e0b',
  OTHER: '#6b7280',
};

const CATEGORY_LABELS = {
  FOOD: 'Food',
  TRANSPORT: 'Transport',
  SHOPPING: 'Shopping',
  HEALTH: 'Health',
  ENTERTAINMENT: 'Entertainment',
  UTILITIES: 'Utilities',
  OTHER: 'Other',
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="glass rounded-xl px-4 py-3 shadow-xl">
        <p className="text-sm font-semibold text-surface-100">
          {CATEGORY_LABELS[data.name] || data.name}
        </p>
        <p className="text-sm text-surface-300 mt-1">
          ${data.value.toFixed(2)}
        </p>
        <p className="text-xs text-surface-400 mt-0.5">
          {((data.value / data.payload.totalAll) * 100).toFixed(1)}%
        </p>
      </div>
    );
  }
  return null;
};

export default function CategoryPieChart({ data = [] }) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-64 text-surface-500 text-sm">
        No expense data available
      </div>
    );
  }

  const totalAll = data.reduce((sum, d) => sum + d.total, 0);
  const chartData = data.map((d) => ({
    name: d.category,
    value: d.total,
    totalAll,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={3}
          dataKey="value"
          stroke="none"
        >
          {chartData.map((entry) => (
            <Cell
              key={entry.name}
              fill={CATEGORY_COLORS[entry.name] || '#6b7280'}
            />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          formatter={(value) => (
            <span className="text-xs text-surface-300">
              {CATEGORY_LABELS[value] || value}
            </span>
          )}
          iconType="circle"
          iconSize={8}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
