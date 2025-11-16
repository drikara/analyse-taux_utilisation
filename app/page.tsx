'use client';

import { useState } from 'react';
import UploadZone from '@/components/upload-zone';
import Dashboard from '@/components/dashboard';
import Header from '@/components/header';

export interface AnalyticsData {
  url: string;
  titre: string;
  date: string;
  duree: number;
  users: string;
  email: string;
}

export default function Home() {
  const [data, setData] = useState<AnalyticsData[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const handleDataLoaded = (analysisData: AnalyticsData[]) => {
    setData(analysisData);
    setIsLoaded(true);
  };

  const handleReset = () => {
    setData([]);
    setIsLoaded(false);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-slate-50">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        {!isLoaded ? (
          <UploadZone onDataLoaded={handleDataLoaded} />
        ) : (
          <Dashboard data={data} onReset={handleReset} />
        )}
      </div>
    </main>
  );
}
