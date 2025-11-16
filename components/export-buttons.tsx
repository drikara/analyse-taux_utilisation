'use client';

import { FileDown, FileText } from 'lucide-react';
import * as XLSX from 'xlsx';
import { AnalyticsData } from '@/app/page';

interface ExportButtonsProps {
  data: AnalyticsData[];
  stats: any;
  monthYear: string;
}

export default function ExportButtons({ data, stats, monthYear }: ExportButtonsProps) {
  const handleExportExcel = () => {
    try {
      // Créer un workbook avec 2 feuilles
      const workbook = XLSX.utils.book_new();

      // Feuille 1: Résumé des statistiques
      const summaryData = [
        ['RÉSUMÉ DE L\'ANALYSE'],
        [''],
        ['Période', monthYear],
        ['Nombre d\'utilisateurs', stats.uniqueUsers],
        ['Nombre de visites', stats.totalVisits],
        ['Durée moyenne (secondes)', stats.avgDuration],
        ['Taux d\'utilisation (%)', stats.utilizationRate],
        [''],
        ['PAGES POPULAIRES'],
        ...stats.topUrls.map((url: any) => [url.url, url.visits, url.duration]),
      ];

      const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(workbook, summarySheet, 'Résumé');

      // Feuille 2: Données détaillées
      const detailedData = [
        ['Date', 'URL', 'Titre', 'Durée (s)', 'Utilisateur', 'Email'],
        ...data.map((row) => [
          row.date,
          row.url,
          row.titre,
          row.duree,
          row.users,
          row.email,
        ]),
      ];

      const detailedSheet = XLSX.utils.aoa_to_sheet(detailedData);
      XLSX.utils.book_append_sheet(workbook, detailedSheet, 'Détails');

      // Télécharger le fichier
      XLSX.writeFile(workbook, `Analytics_${monthYear.replace(/\s+/g, '_')}.xlsx`);
    } catch (error) {
      console.error('Erreur lors de l\'export Excel:', error);
      alert('Erreur lors de l\'export Excel');
    }
  };

  const handleExportPDF = async () => {
    try {
      // Import dynamique de jsPDF
      const { jsPDF } = await import('jspdf');
      
      // Tentative d'import de jspdf-autotable avec fallback
      let autoTable: any;
      try {
        autoTable = (await import('jspdf-autotable')).default;
      } catch (error) {
        console.warn('jspdf-autotable non disponible, utilisation de la version basique');
        // Fallback : exporter un PDF basique sans tableau
        await handleExportBasicPDF(jsPDF);
        return;
      }

      const pdf = new jsPDF();
      
      // Étendre l'objet pdf avec autoTable
      (pdf as any).autoTable = autoTable;
      
      let yPosition = 20;

      // En-tête
      pdf.setFontSize(16);
      pdf.text('RAPPORT ANALYTICS', 20, yPosition);
      yPosition += 10;

      // Période
      pdf.setFontSize(11);
      pdf.text(`Période: ${monthYear}`, 20, yPosition);
      yPosition += 10;

      // Statistiques principales
      pdf.setFontSize(12);
      pdf.text('STATISTIQUES PRINCIPALES', 20, yPosition);
      yPosition += 7;

      const statsData = [
        ['Métrique', 'Valeur'],
        ['Utilisateurs uniques', stats.uniqueUsers.toString()],
        ['Nombre de visites', stats.totalVisits.toString()],
        ['Durée moyenne (secondes)', stats.avgDuration.toString()],
        ['Taux d\'utilisation (%)', stats.utilizationRate.toString()],
      ];

      (pdf as any).autoTable({
        startY: yPosition,
        head: [statsData[0]],
        body: statsData.slice(1),
        margin: 20,
        headStyles: { fillColor: [20, 184, 166], textColor: 255 },
        bodyStyles: { textColor: 50 },
      });

      yPosition = (pdf as any).lastAutoTable.finalY + 10;

      // Pages populaires
      pdf.setFontSize(12);
      pdf.text('PAGES POPULAIRES', 20, yPosition);
      yPosition += 7;

      const urlsData = [
        ['URL', 'Visites', 'Durée (s)'],
        ...stats.topUrls.map((url: any) => [
          url.url.substring(0, 50),
          url.visits.toString(),
          url.duration.toString(),
        ]),
      ];

      (pdf as any).autoTable({
        startY: yPosition,
        head: [urlsData[0]],
        body: urlsData.slice(1),
        margin: 20,
        headStyles: { fillColor: [20, 184, 166], textColor: 255 },
        bodyStyles: { textColor: 50 },
        columnStyles: {
          0: { cellWidth: 100 },
          1: { cellWidth: 30 },
          2: { cellWidth: 30 },
        },
      });

      // Si c'est pas la dernière page et qu'on a beaucoup de données
      if ((pdf as any).lastAutoTable.finalY > 250) {
        pdf.addPage();
      }

      // Tableau détaillé des données
      yPosition = (pdf as any).lastAutoTable.finalY + 10;
      pdf.setFontSize(12);
      pdf.text('DONNÉES DÉTAILLÉES', 20, yPosition);
      yPosition += 7;

      const tableData = [
        ['Date', 'URL', 'Titre', 'Durée', 'User', 'Email'],
        ...data.slice(0, 50).map((row) => [
          row.date,
          row.url.substring(0, 25),
          row.titre.substring(0, 20),
          row.duree.toString(),
          row.users,
          row.email,
        ]),
      ];

      (pdf as any).autoTable({
        startY: yPosition,
        head: [tableData[0]],
        body: tableData.slice(1),
        margin: 20,
        headStyles: { fillColor: [20, 184, 166], textColor: 255 },
        bodyStyles: { textColor: 50, fontSize: 8 },
        columnStyles: {
          0: { cellWidth: 20 },
          1: { cellWidth: 25 },
          2: { cellWidth: 25 },
          3: { cellWidth: 15 },
          4: { cellWidth: 15 },
          5: { cellWidth: 25 },
        },
      });

      pdf.save(`Analytics_${monthYear.replace(/\s+/g, '_')}.pdf`);
    } catch (error) {
      console.error('Erreur lors de l\'export PDF:', error);
      alert('Erreur lors de l\'export PDF');
    }
  };

  // Fallback pour PDF basique sans autoTable
  const handleExportBasicPDF = async (jsPDF: any) => {
    const pdf = new jsPDF();
    
    pdf.setFontSize(16);
    pdf.text('RAPPORT ANALYTICS', 20, 20);
    pdf.setFontSize(11);
    pdf.text(`Période: ${monthYear}`, 20, 35);
    
    pdf.setFontSize(12);
    pdf.text('STATISTIQUES PRINCIPALES', 20, 50);
    
    let yPos = 60;
    pdf.text(`Utilisateurs uniques: ${stats.uniqueUsers}`, 20, yPos); yPos += 7;
    pdf.text(`Nombre de visites: ${stats.totalVisits}`, 20, yPos); yPos += 7;
    pdf.text(`Durée moyenne: ${stats.avgDuration}s`, 20, yPos); yPos += 7;
    pdf.text(`Taux d'utilisation: ${stats.utilizationRate}%`, 20, yPos); yPos += 15;
    
    pdf.text('PAGES POPULAIRES', 20, yPos); yPos += 10;
    
    stats.topUrls.forEach((url: any, index: number) => {
      if (yPos > 270) {
        pdf.addPage();
        yPos = 20;
      }
      pdf.text(`${url.url.substring(0, 40)} - ${url.visits} visites`, 20, yPos);
      yPos += 5;
    });

    pdf.save(`Analytics_${monthYear.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <div className="flex gap-2 flex-wrap">
      <button
        onClick={handleExportExcel}
        className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 font-medium text-white hover:bg-green-700 transition-colors cursor-pointer"
      >
        <FileDown className="h-4 w-4" />
        Exporter Excel
      </button>
      {/* <button
        onClick={handleExportPDF}
        className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700 transition-colors cursor-pointer"
      >
        <FileText className="h-4 w-4" />
        Exporter PDF
      </button> */}
    </div>
  );
}