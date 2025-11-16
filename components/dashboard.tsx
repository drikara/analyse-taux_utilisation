'use client';

import { useMemo, useState } from 'react';
import { AnalyticsData } from '@/app/page';
import StatCard from './stat-card';
import DataTable from './data-table';
import ExportButtons from './export-buttons';
import { Users, Eye, TrendingUp, Calendar } from 'lucide-react';

interface DashboardProps {
  data: AnalyticsData[];
  onReset: () => void;
}

function parseDateFromString(dateStr: string): Date {
  if (!dateStr) return new Date(NaN);
  
  // Format JJ/MM/YYYY
  const parts = dateStr.split('/');
  if (parts.length === 3) {
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const year = parseInt(parts[2], 10);
    return new Date(year, month, day);
  }
  
  return new Date(dateStr);
}

export default function Dashboard({ data, onReset }: DashboardProps) {
  const [stats, setStats] = useState(() => {
    if (!data.length) return null;

    const dates = data
      .map((d) => parseDateFromString(d.date))
      .filter((date) => !isNaN(date.getTime()))
      .sort((a, b) => b.getTime() - a.getTime());

    if (dates.length === 0) {
      return null;
    }

    const latestDate = dates[0];
    const monthYear = latestDate.toLocaleDateString('fr-FR', {
      month: 'long',
      year: 'numeric',
    });

    const uniqueUsers = new Set(data.map((d) => d.email)).size;
    const totalVisits = data.length;
    const avgDuration = data.reduce((sum, d) => sum + d.duree, 0) / data.length;
    const utilizationRate = (totalVisits / (uniqueUsers * 10)) * 100;

    const urlStats = data.reduce(
      (acc, item) => {
        const existing = acc.find((u) => u.url === item.url);
        if (existing) {
          existing.visits += 1;
          existing.duration += item.duree;
        } else {
          acc.push({
            url: item.url,
            visits: 1,
            duration: item.duree,
          });
        }
        return acc;
      },
      [] as { url: string; visits: number; duration: number }[]
    );

    urlStats.sort((a, b) => b.visits - a.visits);

    return {
      monthYear,
      uniqueUsers,
      totalVisits,
      avgDuration: Math.round(avgDuration),
      utilizationRate: Math.min(100, Math.round(utilizationRate)),
      topUrls: urlStats.slice(0, 5),
    };
  });

  if (!stats) return null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">
            Rapport de l'analyse
          </h2>
          <p className="mt-2 text-slate-600">
            Période : <span className="font-semibold text-teal-600">{stats.monthYear}</span>
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <ExportButtons data={data} stats={stats} monthYear={stats.monthYear} />
          <button
            onClick={onReset}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Importer un autre fichier
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Utilisateurs"
          value={stats.uniqueUsers}
          icon={<Users className="h-6 w-6" />}
          color="teal"
          unit="personnes"
        />
        <StatCard
          title="Visites"
          value={stats.totalVisits}
          icon={<Eye className="h-6 w-6" />}
          color="blue"
          unit="pages"
        />
        <StatCard
          title="Durée moyenne"
          value={stats.avgDuration}
          icon={<Calendar className="h-6 w-6" />}
          color="slate"
          unit="secondes"
        />
        <StatCard
          title="Taux d'utilisation"
          value={stats.utilizationRate}
          icon={<TrendingUp className="h-6 w-6" />}
          color="green"
          unit="%"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top URLs */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Pages populaires</h3>
          <div className="space-y-3">
            {stats.topUrls.map((url, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-lg bg-slate-50 p-3"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 truncate text-sm">
                    {url.url.substring(0, 40)}
                    {url.url.length > 40 ? '...' : ''}
                  </p>
                </div>
                <div className="ml-4 text-right">
                  <p className="font-semibold text-teal-600">{url.visits}</p>
                  <p className="text-xs text-slate-500">{url.duration}s</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Statistiques détaillées */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Résumé</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-600">Mois</span>
              <span className="font-semibold text-slate-900">{stats.monthYear}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <span className="text-slate-600">Total pages</span>
              <span className="font-semibold text-blue-600">{stats.totalVisits}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="text-slate-600">Utilisateurs uniques</span>
              <span className="font-semibold text-green-600">
                {stats.uniqueUsers}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-teal-50 rounded-lg">
              <span className="text-slate-600">Taux utilisation</span>
              <span className="font-semibold text-teal-600">
                {stats.utilizationRate}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tableau des données */}
      <DataTable data={data} />
    </div>
  );
}
