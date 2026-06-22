"use client";

import React, { useState } from "react";
import axios from "axios";
import { Layers, Wand2 } from "lucide-react";
import { Uploader } from "@/components/Uploader";
import { VectorizeOptions } from "@/components/VectorizeOptions";
import { ComparisonViewer } from "@/components/ComparisonViewer";

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [vectorizedUrl, setVectorizedUrl] = useState<string | null>(null);
  
  // Settings
  const [colors, setColors] = useState<number>(16);
  const [upscale, setUpscale] = useState<boolean>(true);
  const [smoothing, setSmoothing] = useState<number>(1.0);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setOriginalUrl(URL.createObjectURL(file));
    setVectorizedUrl(null); // Reset when new file is selected
    setError(null);
  };

  const handleProcess = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("colors", colors.toString());
      formData.append("upscale", upscale.toString());
      formData.append("smoothing", smoothing.toString());

      const response = await axios.post("http://localhost:8000/api/vectorize", formData, {
        responseType: "blob",
        timeout: 600000, // 10 minutes timeout since upscale takes time
      });

      const url = URL.createObjectURL(new Blob([response.data], { type: "image/svg+xml" }));
      setVectorizedUrl(url);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || "Ocorreu um erro ao processar a imagem. O servidor backend está rodando?");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center rounded-2xl bg-indigo-100 p-4 dark:bg-indigo-900/30 mb-2">
            <Wand2 className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Vetorizador <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600">Pro</span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-slate-600 dark:text-slate-400">
            Transforme imagens em SVGs perfeitos para camisetas, DTF e bordado com IA e redução inteligente de cores.
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 border border-red-200 dark:bg-red-900/20 dark:border-red-900/50 dark:text-red-400">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar / Controls */}
          <div className="lg:col-span-1 space-y-6">
            {!originalUrl ? (
              <Uploader onFileSelect={handleFileSelect} />
            ) : (
              <div className="glass-panel rounded-2xl p-4 overflow-hidden relative group">
                <img 
                  src={originalUrl} 
                  alt="Original" 
                  className="w-full h-48 object-cover rounded-xl"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-2xl">
                  <button 
                    onClick={() => {
                      setSelectedFile(null);
                      setOriginalUrl(null);
                      setVectorizedUrl(null);
                    }}
                    className="bg-white text-slate-900 px-4 py-2 rounded-lg font-medium text-sm shadow-lg hover:scale-105 transition-transform"
                  >
                    Trocar Imagem
                  </button>
                </div>
              </div>
            )}

            <VectorizeOptions
              colors={colors}
              setColors={setColors}
              upscale={upscale}
              setUpscale={setUpscale}
              smoothing={smoothing}
              setSmoothing={setSmoothing}
              isProcessing={isProcessing}
              onProcess={handleProcess}
            />
          </div>

          {/* Main Area */}
          <div className="lg:col-span-2">
            {vectorizedUrl && originalUrl ? (
              <ComparisonViewer originalImage={originalUrl} vectorizedSvg={vectorizedUrl} />
            ) : (
              <div className="h-full min-h-[500px] rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/50 flex flex-col items-center justify-center text-slate-400 dark:border-slate-800 dark:bg-slate-900/20">
                <Layers className="h-16 w-16 mb-4 opacity-50" />
                <p className="text-lg font-medium">Faça o upload e vectorize para ver o resultado aqui.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
