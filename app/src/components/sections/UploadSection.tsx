import React, { useCallback, useState } from 'react';
import { Upload, FileText, Image, Layers, Shield, ArrowRight, Database, FolderOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UploadSectionProps {
  onFileSelect: (file: File) => void;
  onSampleClick: () => void;
  onBatchClick: () => void;
  onDatabaseClick: () => void;
}

export const UploadSection: React.FC<UploadSectionProps> = ({ 
  onFileSelect, 
  onSampleClick,
  onBatchClick,
  onDatabaseClick 
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      onFileSelect(files[0]);
    }
  }, [onFileSelect]);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onFileSelect(files[0]);
    }
  }, [onFileSelect]);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9] relative overflow-hidden">
      {/* Grain Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%' height='100%' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Navigation */}
      <nav className="absolute top-0 left-0 right-0 z-10 px-8 py-6">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">P</span>
            </div>
            <span className="font-semibold text-gray-900">PrimeOCR</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-gray-600">
            <span className="hover:text-gray-900 cursor-pointer transition-colors">Upload</span>
            <span className="hover:text-gray-900 cursor-pointer transition-colors">Review</span>
            <span className="hover:text-gray-900 cursor-pointer transition-colors">Export</span>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-6">
        <div className="w-full max-w-5xl">
          {/* Main Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="grid md:grid-cols-2 min-h-[520px]">
              {/* Left - Drop Zone */}
              <div className="p-8 flex flex-col">
                <div
                  onClick={handleClick}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={cn(
                    'flex-1 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all',
                    isDragging 
                      ? 'border-indigo-500 bg-indigo-50' 
                      : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                  )}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.tiff"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mb-4">
                    <Upload className="w-8 h-8 text-indigo-600" />
                  </div>
                  <p className="text-lg font-medium text-gray-900 mb-2">
                    Drop file here
                  </p>
                  <p className="text-sm text-gray-500">
                    or click to browse
                  </p>
                  <p className="text-xs text-gray-400 mt-4">
                    Supports: PDF, PNG, JPG, TIFF
                  </p>
                </div>
              </div>

              {/* Right - Content */}
              <div className="p-8 flex flex-col justify-center bg-gradient-to-br from-gray-50 to-white">
                <h1 className="text-4xl font-semibold text-gray-900 mb-4 leading-tight">
                  Upload your banking document
                </h1>
                <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                  AI-powered OCR with real-time extraction, confidence scoring, and human-in-the-loop validation.
                </p>

                <button
                  onClick={handleClick}
                  className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6 py-3 rounded-xl transition-all hover:shadow-lg hover:shadow-indigo-200 mb-4"
                >
                  <Upload className="w-5 h-5" />
                  Select file
                </button>

                <button
                  onClick={onSampleClick}
                  className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium transition-colors mb-6"
                >
                  View a sample review
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Additional Actions */}
                <div className="flex gap-3 pt-4 border-t border-gray-200">
                  <button
                    onClick={onBatchClick}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors text-sm"
                  >
                    <FolderOpen className="w-4 h-4" />
                    Batch Process
                  </button>
                  <button
                    onClick={onDatabaseClick}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors text-sm"
                  >
                    <Database className="w-4 h-4" />
                    Database
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Supported Types */}
          <div className="mt-8 flex items-center justify-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-gray-200">
              <Shield className="w-4 h-4 text-indigo-600" />
              <span className="text-sm text-gray-600">Supported:</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-gray-200">
              <FileText className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">PDF</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-gray-200">
              <Image className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">PNG / JPG</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-gray-200">
              <Layers className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">Multi-page</span>
            </div>
          </div>

          {/* Features */}
          <div className="mt-12 grid grid-cols-3 gap-6">
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center mb-3">
                <span className="text-indigo-600 font-bold">1</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">Real OCR</h3>
              <p className="text-sm text-gray-500">Tesseract + AI NER extraction</p>
            </div>
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center mb-3">
                <span className="text-indigo-600 font-bold">2</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">Human Review</h3>
              <p className="text-sm text-gray-500">Edit & validate extracted data</p>
            </div>
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center mb-3">
                <span className="text-indigo-600 font-bold">3</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">CBS Ready</h3>
              <p className="text-sm text-gray-500">Export to Core Banking System</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadSection;
