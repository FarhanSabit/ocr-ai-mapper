import React from 'react';
import { Check, AlertTriangle, AlertCircle, ArrowRight, Sparkles } from 'lucide-react';
import { AccountOpeningFormTwin } from '@/components/forms/AccountOpeningFormTwin';
import { ChequeBookFormTwin } from '@/components/forms/ChequeBookFormTwin';
import { DebitCardFormTwin } from '@/components/forms/DebitCardFormTwin';
import { cn } from '@/lib/utils';
import type { OCRResult, ExtractedField } from '@/types';

interface ReviewSectionProps {
  result: OCRResult;
  onConfirm: () => void;
  onFieldClick?: (fieldPath: string, field: ExtractedField) => void;
  activeFieldPath?: string | null;
}

const AccuracyRing: React.FC<{ score: number }> = ({ score }) => {
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative w-32 h-32">
      <svg className="w-full h-full -rotate-90">
        <circle
          cx="64"
          cy="64"
          r="45"
          fill="none"
          stroke="#E6E8EC"
          strokeWidth="8"
        />
        <circle
          cx="64"
          cy="64"
          r="45"
          fill="none"
          stroke="#4F5DFF"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-1000"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-gray-900">{score}%</span>
        <span className="text-xs text-gray-500">Accuracy</span>
      </div>
    </div>
  );
};

const ConfidenceBreakdown: React.FC<{ result: OCRResult }> = ({ result }) => {
  const data = result.extractedData as any;
  let high = 0, medium = 0, low = 0;

  const countConfidence = (obj: any) => {
    Object.values(obj).forEach((value: any) => {
      if (value && typeof value === 'object') {
        if (value.confidence) {
          if (value.confidence.level === 'high') high++;
          else if (value.confidence.level === 'medium') medium++;
          else if (value.confidence.level === 'low') low++;
        } else {
          countConfidence(value);
        }
      }
    });
  };

  countConfidence(data);

  const items = [
    { label: 'High confidence', count: high, color: 'bg-emerald-100 text-emerald-700', icon: Check },
    { label: 'Medium confidence', count: medium, color: 'bg-amber-100 text-amber-700', icon: AlertTriangle },
    { label: 'Needs review', count: low, color: 'bg-rose-100 text-rose-700', icon: AlertCircle },
  ];

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.label} className="flex items-center justify-between p-3 rounded-lg bg-white border border-gray-200">
          <div className="flex items-center gap-3">
            <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', item.color)}>
              <item.icon className="w-4 h-4" />
            </div>
            <span className="text-sm font-medium text-gray-700">{item.label}</span>
          </div>
          <span className="text-lg font-semibold text-gray-900">{item.count}</span>
        </div>
      ))}
    </div>
  );
};

export const ReviewSection: React.FC<ReviewSectionProps> = ({
  result,
  onConfirm,
  onFieldClick,
  activeFieldPath,
}) => {
  const renderForm = () => {
    switch (result.documentType) {
      case 'Account Opening Form (AOF)':
        return (
          <AccountOpeningFormTwin
            data={result.extractedData as any}
            onFieldClick={onFieldClick}
            activeFieldPath={activeFieldPath}
          />
        );
      case 'Cheque Book Request Form':
        return (
          <ChequeBookFormTwin
            data={result.extractedData as any}
            onFieldClick={onFieldClick}
            activeFieldPath={activeFieldPath}
          />
        );
      case 'Debit Card Request Form':
        return (
          <DebitCardFormTwin
            data={result.extractedData as any}
            onFieldClick={onFieldClick}
            activeFieldPath={activeFieldPath}
          />
        );
      default:
        return (
          <AccountOpeningFormTwin
            data={result.extractedData as any}
            onFieldClick={onFieldClick}
            activeFieldPath={activeFieldPath}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9] relative overflow-hidden py-8">
      {/* Grain Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%' height='100%' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left - Digital Twin Form */}
          <div className="lg:col-span-2">
            {renderForm()}
          </div>

          {/* Right - Review Panel */}
          <div className="space-y-6">
            {/* AI Review Card */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-semibold text-gray-900">AI Review Complete</h3>
              </div>
              <p className="text-gray-600 text-sm mb-6">
                All fields have been mapped. High-confidence fields are pre-approved.
              </p>
              
              <button
                onClick={onConfirm}
                className="w-full inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6 py-3 rounded-xl transition-all hover:shadow-lg hover:shadow-indigo-200"
              >
                Confirm and continue
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Accuracy Score */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
                Accuracy Score
              </h3>
              <div className="flex justify-center">
                <AccuracyRing score={Math.round(result.confidenceScore * 100)} />
              </div>
            </div>

            {/* Confidence Breakdown */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
                Confidence Breakdown
              </h3>
              <ConfidenceBreakdown result={result} />
            </div>

            {/* Document Info */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
                Document Info
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Type</span>
                  <span className="font-medium text-gray-900">{result.documentType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Engine</span>
                  <span className="font-medium text-gray-900 capitalize">
                    {result.processingMetadata.ocrEngine.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Pages</span>
                  <span className="font-medium text-gray-900">
                    {result.processingMetadata.pagesProcessed}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Processed</span>
                  <span className="font-medium text-gray-900">
                    {new Date(result.processingMetadata.processedAt).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewSection;
