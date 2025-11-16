'use client';

import { useState } from 'react';
import { AnalyticsData } from '@/app/page';
import { ChevronUp, ChevronDown } from 'lucide-react';

interface DataTableProps {
  data: AnalyticsData[];
}

type SortField = keyof AnalyticsData;
type SortOrder = 'asc' | 'desc';

export default function DataTable({ data }: DataTableProps) {
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedData = [...data].sort((a, b) => {
    let aValue = a[sortField];
    let bValue = b[sortField];

    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase();
      bValue = (bValue as string).toLowerCase();
    }

    if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <div className="w-4 h-4" />;
    return sortOrder === 'asc' ? (
      <ChevronUp className="w-4 h-4" />
    ) : (
      <ChevronDown className="w-4 h-4" />
    );
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-left">
                <button
                  onClick={() => handleSort('date')}
                  className="flex items-center gap-2 font-semibold text-slate-900 hover:text-slate-700"
                >
                  Date
                  <SortIcon field="date" />
                </button>
              </th>
              <th className="px-6 py-4 text-left">
                <button
                  onClick={() => handleSort('url')}
                  className="flex items-center gap-2 font-semibold text-slate-900 hover:text-slate-700"
                >
                  URL
                  <SortIcon field="url" />
                </button>
              </th>
              <th className="px-6 py-4 text-left">
                <button
                  onClick={() => handleSort('titre')}
                  className="flex items-center gap-2 font-semibold text-slate-900 hover:text-slate-700"
                >
                  Titre
                  <SortIcon field="titre" />
                </button>
              </th>
              <th className="px-6 py-4 text-right">
                <button
                  onClick={() => handleSort('duree')}
                  className="flex items-center justify-end gap-2 font-semibold text-slate-900 hover:text-slate-700"
                >
                  Durée (s)
                  <SortIcon field="duree" />
                </button>
              </th>
              <th className="px-6 py-4 text-left">
                <button
                  onClick={() => handleSort('users')}
                  className="flex items-center gap-2 font-semibold text-slate-900 hover:text-slate-700"
                >
                  User
                  <SortIcon field="users" />
                </button>
              </th>
              <th className="px-6 py-4 text-left">Email</th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((row, idx) => (
              <tr
                key={idx}
                className="border-t border-slate-200 hover:bg-slate-50 transition-colors"
              >
                <td className="px-6 py-4 text-sm text-slate-900">
                  {new Date(row.date).toLocaleDateString('fr-FR')}
                </td>
                <td className="px-6 py-4 text-sm text-slate-600 truncate max-w-xs">
                  {row.url}
                </td>
                <td className="px-6 py-4 text-sm text-slate-600 truncate max-w-xs">
                  {row.titre}
                </td>
                <td className="px-6 py-4 text-sm text-right font-medium text-slate-900">
                  {row.duree}
                </td>
                <td className="px-6 py-4 text-sm text-slate-600">{row.users}</td>
                <td className="px-6 py-4 text-sm text-slate-600 truncate max-w-xs">
                  {row.email}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
