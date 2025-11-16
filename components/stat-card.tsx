interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: 'teal' | 'blue' | 'green' | 'slate';
  unit?: string;
}

const colorClasses = {
  teal: 'bg-teal-50 text-teal-600 border-teal-200',
  blue: 'bg-blue-50 text-blue-600 border-blue-200',
  green: 'bg-green-50 text-green-600 border-green-200',
  slate: 'bg-slate-50 text-slate-600 border-slate-200',
};

const iconClasses = {
  teal: 'text-teal-600',
  blue: 'text-blue-600',
  green: 'text-green-600',
  slate: 'text-slate-600',
};

export default function StatCard({
  title,
  value,
  icon,
  color,
  unit,
}: StatCardProps) {
  return (
    <div
      className={`rounded-xl border ${colorClasses[color]} p-6 transition-all hover:shadow-lg`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium text-slate-700">{title}</h3>
        <div className={`rounded-lg p-2 ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold text-slate-900">{value}</span>
        {unit && <span className="text-sm text-slate-600">{unit}</span>}
      </div>
    </div>
  );
}
