'use client';

import { useState, useRef } from 'react';
import { Upload } from 'lucide-react';
import * as XLSX from 'xlsx';
import { AnalyticsData } from '@/app/page';

interface UploadZoneProps {
  onDataLoaded: (data: AnalyticsData[]) => void;
}

function parseExcelDate(excelDate: any): string {
  if (!excelDate) return '';
  
  // Si c'est déjà une date valide (string au format JJ/MM/YYYY, YYYY-MM-DD, etc.)
  if (typeof excelDate === 'string') {
    const trimmed = excelDate.trim();
    // Essayer de parser la chaîne
    const parsed = new Date(trimmed);
    if (!isNaN(parsed.getTime())) {
      return formatDateFR(parsed);
    }
    return trimmed;
  }
  
  // Si c'est un nombre Excel (jours depuis 1900)
  if (typeof excelDate === 'number') {
    const excelEpoch = new Date(1900, 0, 1);
    const msPerDay = 24 * 60 * 60 * 1000;
    const adjustment = excelDate > 59 ? 1 : 0;
    const jsDate = new Date(excelEpoch.getTime() + (excelDate - adjustment - 1) * msPerDay);
    return formatDateFR(jsDate);
  }
  
  // Si c'est déjà un objet Date
  if (excelDate instanceof Date) {
    return formatDateFR(excelDate);
  }
  
  return '';
}

function formatDateFR(date: Date): string {
  if (isNaN(date.getTime())) return '';
  
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  
  return `${day}/${month}/${year}`;
}

export default function UploadZone({ onDataLoaded }: UploadZoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const processFile = (file: File) => {
    if (!file.name.match(/\.(xlsx|xls|csv)$/i)) {
      setError('Veuillez importer un fichier Excel ou CSV valide');
      return;
    }

    setIsProcessing(true);
    setError(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary', cellDates: true });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        const validatedData: AnalyticsData[] = jsonData
          .map((row: any) => {
            const parsedDate = parseExcelDate(row['Date']);
            return {
              url: row['Url des pages'] || row['URL'] || row['url'] || '',
              titre: row['Titre contenus'] || row['Titre'] || row['titre'] || '',
              date: parsedDate,
              duree: parseInt(row['Durée de visite'] || row['Duree'] || row['duree'] || '0'),
              users: row['Users'] || row['User'] || row['users'] || row['user'] || '',
              email: row['Users email'] || row['Email'] || row['email'] || '',
            };
          })
          .filter((item: AnalyticsData) => item.url && item.date && item.date.length > 0);

        if (validatedData.length === 0) {
          setError('Aucune donnée valide trouvée. Vérifiez le format de votre fichier et que vous avez une colonne Date.');
          setIsProcessing(false);
          return;
        }

        onDataLoaded(validatedData);
      } catch (err) {
        setError('Erreur lors de la lecture du fichier. Vérifiez le format.');
        console.error('Erreur:', err);
        setIsProcessing(false);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  return (
    <div className="mx-auto max-w-2xl py-12">
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`relative rounded-2xl border-2 border-dashed transition-all ${
          isDragging
            ? 'border-orange-500 bg-orange-50'
            : 'border-slate-300 bg-slate-50'
        } p-12 text-center`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileSelect}
          className="hidden"
          disabled={isProcessing}
        />

        <div className="flex justify-center mb-4">
          <div className="rounded-full bg-orange-100 p-4">
            <Upload className="h-8 w-8 text-orange-600" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          Importez votre fichier Excel
        </h2>

        <p className="text-slate-600 mb-6">
          Glissez et déposez votre fichier ici ou cliquez pour parcourir
        </p>

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isProcessing}
          className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700 disabled:opacity-50 transition-colors cursor-pointer"
        >
          {isProcessing ? 'Traitement en cours...' : 'Sélectionner un fichier'}
        </button>

        <div className="mt-8 pt-8 border-t border-slate-200">
          <p className="text-sm text-slate-600 mb-3">
            Format attendu : colonnes avec
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {['URL', 'Titre', 'Date', 'Durée', 'Users', 'Email'].map((col) => (
              <span
                key={col}
                className="inline-block rounded-full bg-teal-100 px-3 py-1 text-xs font-medium text-teal-900"
              >
                {col}
              </span>
            ))}
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
