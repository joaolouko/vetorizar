"use client";

import React, { useState } from "react";
import { ReactCompareSlider, ReactCompareSliderImage } from "react-compare-slider";
import { Download, FileType, CheckCircle2 } from "lucide-react";

interface ComparisonViewerProps {
  originalImage: string; // URL
  vectorizedSvg: string; // SVG Content as string or URL. Here we assume URL for simplicity
}

export function ComparisonViewer({ originalImage, vectorizedSvg }: ComparisonViewerProps) {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownload = (format: "svg" | "eps" | "pdf") => {
    // For MVP, we just download the SVG directly. 
    // EPS/PDF would require backend endpoint, which we can add later.
    if (format === "svg") {
      const a = document.createElement("a");
      a.href = vectorizedSvg;
      a.download = "vectorized.svg";
      a.click();
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3000);
    } else {
      alert(`Exportar para ${format.toUpperCase()} estará disponível na próxima versão!`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel overflow-hidden rounded-2xl p-2">
        <ReactCompareSlider
          itemOne={<ReactCompareSliderImage src={originalImage} alt="Original" />}
          itemTwo={<ReactCompareSliderImage src={vectorizedSvg} alt="Vetorizado" />}
          className="h-[500px] w-full rounded-xl object-contain bg-slate-100/50 dark:bg-slate-800/50"
        />
        <div className="mt-4 flex justify-between px-4 pb-2 text-sm font-medium text-slate-500">
          <span>Original (Raster)</span>
          <span>Vetorizado (SVG)</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={() => handleDownload("svg")}
          className="group relative flex flex-1 items-center justify-center space-x-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-4 text-white shadow-lg shadow-indigo-500/25 transition-all hover:scale-[1.02] hover:shadow-indigo-500/40"
        >
          {downloaded ? (
            <CheckCircle2 className="h-5 w-5" />
          ) : (
            <Download className="h-5 w-5 group-hover:-translate-y-1 transition-transform" />
          )}
          <span className="font-semibold">Download SVG</span>
        </button>
        
        <button
          onClick={() => handleDownload("eps")}
          className="flex flex-1 items-center justify-center space-x-2 rounded-xl border border-slate-200 bg-white/50 px-6 py-4 text-slate-700 shadow-sm transition-all hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <FileType className="h-5 w-5 text-emerald-500" />
          <span className="font-semibold">Exportar EPS</span>
        </button>

        <button
          onClick={() => handleDownload("pdf")}
          className="flex flex-1 items-center justify-center space-x-2 rounded-xl border border-slate-200 bg-white/50 px-6 py-4 text-slate-700 shadow-sm transition-all hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <FileType className="h-5 w-5 text-rose-500" />
          <span className="font-semibold">Exportar PDF</span>
        </button>
      </div>
    </div>
  );
}
