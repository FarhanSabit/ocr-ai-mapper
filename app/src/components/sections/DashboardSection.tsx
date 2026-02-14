import React from 'react';
import { ArrowRight, FileText, CheckCircle, AlertTriangle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { OCRResult, AccuracyMetrics } from '@/types';

interface DashboardSectionProps {
  result: OCRResult;
  onProceed: () => void;
  onCBSSync?: () => void;
}

const MetricCard: React.FC<{
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
}> = ({ label, value, icon, color }) => (
  <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
    <div className="flex items-start justify-between mb-4">
      <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', color)}>
        {icon}
      </div>
    </div>
    <div className="text-3xl font-bold text-gray-900 mb-1">{value}</div>
    <div className="text-sm text-gray-500">{label}</div>
  </div>
);

const AccuracyRing: React.FC<{ score: number; size?: number }> = ({ score, size = 160 }) => {
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="w-full h-full -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E6E8EC"
          strokeWidth="12"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#4F5DFF"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-1000"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-bold text-gray-900">{score}%</span>
        <span className="text-sm text-gray-500 mt-1">Accuracy</span>
      </div>
    </div>
  );
};

export const DashboardSection: React.FC<DashboardSectionProps> = ({ result, onProceed }) => {
  const calculateMetrics = (): AccuracyMetrics => {
    const data = result.extractedData as any;
    let fieldsExtracted = 0;
    let highConfidence = 0;
    let mediumConfidence = 0;
    let lowConfidence = 0;

    const countFields = (obj: any) => {
      Object.values(obj).forEach((value: any) => {
        if (value && typeof value === 'object') {
          if (value.confidence) {
            fieldsExtracted++;
            if (value.confidence.level === 'high') highConfidence++;
            else if (value.confidence.level === 'medium') mediumConfidence++;
            else if (value.confidence.level === 'low') lowConfidence++;
          } else {
            countFields(value);
          }
        }
      });
    };

    countFields(data);

    return {
      overallScore: Math.round(result.confidenceScore * 100),
      fieldsExtracted,
      highConfidence,
      mediumConfidence,
      lowConfidence,
      needsReview: lowConfidence,
    };
  };

  const metrics = calculateMetrics();

  return (
    <div className="min-h-screen bg-[#F6F7F9] relative overflow-hidden flex items-center justify-center py-8">
      {/* Grain Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%' height='100%' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative z-10 w-full max-w-5xl px-6">
        {/* Main Dashboard Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-white">Accuracy Dashboard</h2>
                <p className="text-indigo-200 text-sm mt-1">
                  Based on confidence across all extracted fields
                </p>
              </div>
              <div className="w-14 h-14 bg-white/10 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-2xl">P</span>
              </div>
            </div>
          </div>

          <div className="p-8">
            <div className="grid lg:grid-cols-2 gap-8 items-center mb-8">
              {/* Left - Accuracy Score */}
              <div className="flex flex-col items-center justify-center">
                <AccuracyRing score={metrics.overallScore} />
                <div className="mt-6 text-center">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">
                    <CheckCircle className="w-4 h-4" />
                    Extraction Complete
                  </div>
                </div>
              </div>

              {/* Right - Document Info */}
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3">
                    Document Information
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Document Type</span>
                      <span className="font-medium text-gray-900">{result.documentType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">OCR Engine</span>
                      <span className="font-medium text-gray-900 capitalize">
                        {result.processingMetadata.ocrEngine.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Pages Processed</span>
                      <span className="font-medium text-gray-900">
                        {result.processingMetadata.pagesProcessed}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Processing Time</span>
                      <span className="font-medium text-gray-900">
                        {new Date(result.processingMetadata.processedAt).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Confidence Legend */}
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3">
                    Confidence Levels
                  </h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <div className="w-3 h-3 bg-emerald-500 rounded-full" />
                      <span className="text-gray-600">High (85-100%)</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div className="w-3 h-3 bg-amber-500 rounded-full" />
                      <span className="text-gray-600">Medium (70-84%)</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div className="w-3 h-3 bg-rose-500 rounded-full" />
                      <span className="text-gray-600">Low (Below 70%)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-4 gap-4 mb-8">
              <MetricCard
                label="Fields Extracted"
                value={metrics.fieldsExtracted}
                icon={<FileText className="w-6 h-6 text-indigo-600" />}
                color="bg-indigo-100"
              />
              <MetricCard
                label="High Confidence"
                value={metrics.highConfidence}
                icon={<CheckCircle className="w-6 h-6 text-emerald-600" />}
                color="bg-emerald-100"
              />
              <MetricCard
                label="Medium Confidence"
                value={metrics.mediumConfidence}
                icon={<AlertTriangle className="w-6 h-6 text-amber-600" />}
                color="bg-amber-100"
              />
              <MetricCard
                label="Needs Review"
                value={metrics.needsReview}
                icon={<AlertCircle className="w-6 h-6 text-rose-600" />}
                color="bg-rose-100"
              />
            </div>

            {/* CTA */}
            <div className="flex justify-end">
              <button
                onClick={onProceed}
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-8 py-4 rounded-xl transition-all hover:shadow-lg hover:shadow-indigo-200"
              >
                Proceed to Export
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardSection;
