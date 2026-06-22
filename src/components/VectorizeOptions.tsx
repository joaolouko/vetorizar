"use client";

import React from "react";
import { Settings, Image as ImageIcon, Zap, Maximize } from "lucide-react";

interface VectorizeOptionsProps {
  colors: number;
  setColors: (val: number) => void;
  upscale: boolean;
  setUpscale: (val: boolean) => void;
  smoothing: number;
  setSmoothing: (val: number) => void;
  isProcessing: boolean;
  onProcess: () => void;
}

export function VectorizeOptions({
  colors,
  setColors,
  upscale,
  setUpscale,
  smoothing,
  setSmoothing,
  isProcessing,
  onProcess,
}: VectorizeOptionsProps) {
  const colorOptions = [4, 8, 16, 32, 64];

  return (
    <div className="glass-panel rounded-2xl p-6 space-y-8">
      <div className="flex items-center space-x-2 border-b border-slate-200 pb-4 dark:border-slate-700">
        <Settings className="h-5 w-5 text-indigo-500" />
        <h2 className="text-xl font-semibold">Configurações de Vetorização</h2>
      </div>

      <div className="space-y-6">
        {/* Colors Selection */}
        <div className="space-y-3">
          <label className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-300">
            <ImageIcon className="mr-2 h-4 w-4" />
            Quantidade de Cores
          </label>
          <div className="grid grid-cols-5 gap-2">
            {colorOptions.map((c) => (
              <button
                key={c}
                onClick={() => setColors(c)}
                className={`rounded-lg py-2 text-sm font-medium transition-all ${
                  colors === c
                    ? "bg-indigo-600 text-white shadow-md"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500">
            Menos cores geram arquivos mais leves e estilizados (ideal para silk/DTF).
          </p>
        </div>

        {/* Upscale Toggle */}
        <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
          <div className="space-y-1">
            <label className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-300">
              <Maximize className="mr-2 h-4 w-4 text-emerald-500" />
              Upscale (Real-ESRGAN)
            </label>
            <p className="text-xs text-slate-500">
              Aumenta a resolução da imagem base para bordas mais precisas. Demora mais.
            </p>
          </div>
          <label className="relative inline-flex cursor-pointer items-center">
            <input
              type="checkbox"
              className="peer sr-only"
              checked={upscale}
              onChange={(e) => setUpscale(e.target.checked)}
            />
            <div className="peer h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-indigo-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:border-gray-600 dark:bg-slate-700 dark:peer-focus:ring-indigo-800"></div>
          </label>
        </div>

        {/* Smoothing Slider */}
        <div className="space-y-3">
          <label className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-300">
            <Zap className="mr-2 h-4 w-4" />
            Suavização de Curvas (AlphaMax)
          </label>
          <input
            type="range"
            min="0"
            max="2"
            step="0.1"
            value={smoothing}
            onChange={(e) => setSmoothing(parseFloat(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 dark:bg-slate-700"
          />
          <div className="flex justify-between text-xs text-slate-500">
            <span>Detalhado (Pontudo)</span>
            <span>{smoothing}</span>
            <span>Suave (Arredondado)</span>
          </div>
        </div>

        {/* Process Button */}
        <button
          onClick={onProcess}
          disabled={isProcessing}
          className={`w-full rounded-xl py-4 text-center text-sm font-bold uppercase tracking-wider text-white shadow-lg transition-all ${
            isProcessing
              ? "cursor-not-allowed bg-indigo-400"
              : "bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-500/25"
          }`}
        >
          {isProcessing ? (
            <span className="flex items-center justify-center">
              <svg className="mr-3 h-5 w-5 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processando (Isso pode demorar...)
            </span>
          ) : (
            "Vetorizar Imagem"
          )}
        </button>
      </div>
    </div>
  );
}
