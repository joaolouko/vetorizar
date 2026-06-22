"use client";

import React, { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud } from "lucide-react";
import { motion } from "framer-motion";

interface UploaderProps {
  onFileSelect: (file: File) => void;
}

export function Uploader({ onFileSelect }: UploaderProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
    maxFiles: 1,
  });

  return (
    <div
      {...getRootProps()}
      className={`relative overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-300 ease-in-out cursor-pointer p-12 text-center glass-panel
        ${
          isDragActive
            ? "border-indigo-500 bg-indigo-500/10 scale-[1.02]"
            : "border-slate-300 dark:border-slate-700 hover:border-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800/50"
        }
      `}
    >
      <input {...getInputProps()} />
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center space-y-4"
      >
        <div className="rounded-full bg-indigo-100 p-4 dark:bg-indigo-900/30">
          <UploadCloud className="h-10 w-10 text-indigo-600 dark:text-indigo-400" />
        </div>
        <div className="space-y-1">
          <p className="text-xl font-medium text-slate-700 dark:text-slate-200">
            {isDragActive ? "Solte a imagem aqui..." : "Arraste e solte sua imagem"}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            ou clique para procurar (PNG, JPG, WEBP)
          </p>
        </div>
      </motion.div>
    </div>
  );
}
