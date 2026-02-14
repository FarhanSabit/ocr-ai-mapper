import React, { useEffect, useState } from 'react';
import { Layout, Eye, Pen, Box, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProcessingSectionProps {
  filename: string;
  docId?: string | null;
}

interface ProcessingStep {
  id: string;
  label: string;
  icon: React.ReactNode;
  completed: boolean;
}

export const ProcessingSection: React.FC<ProcessingSectionProps> = ({ filename }) => {
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  
  const [steps, setSteps] = useState<ProcessingStep[]>([
    { id: 'layout', label: 'Detecting form layout', icon: <Layout className="w-5 h-5" />, completed: false },
    { id: 'printed', label: 'Reading printed fields', icon: <Eye className="w-5 h-5" />, completed: false },
    { id: 'handwritten', label: 'Reading handwritten fields', icon: <Pen className="w-5 h-5" />, completed: false },
    { id: 'mapping', label: 'Mapping to digital twin', icon: <Box className="w-5 h-5" />, completed: false },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 2;
      });
    }, 80);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const stepIndex = Math.floor(progress / 25);
    if (stepIndex > currentStep && stepIndex < steps.length) {
      setCurrentStep(stepIndex);
      setSteps(prev => prev.map((step, idx) => ({
        ...step,
        completed: idx < stepIndex
      })));
    }
  }, [progress, currentStep, steps.length]);

  return (
    <div className="min-h-screen bg-[#F6F7F9] relative overflow-hidden flex items-center justify-center">
      {/* Grain Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%' height='100%' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative z-10 w-full max-w-5xl px-6">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          {/* Left - Document Preview */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6">
            <div className="aspect-[3/4] bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center relative overflow-hidden">
              {/* Document Icon */}
              <div className="text-center">
                <div className="w-24 h-32 bg-white rounded-lg shadow-lg mx-auto mb-4 flex items-center justify-center border border-gray-200">
                  <div className="text-center p-4">
                    <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <span className="text-indigo-600 font-bold text-xl">P</span>
                    </div>
                    <div className="text-xs text-gray-400">PDF</div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 font-medium">{filename}</p>
              </div>
              
              {/* Scanning Animation */}
              <div 
                className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent"
                style={{
                  top: `${progress}%`,
                  boxShadow: '0 0 20px rgba(79, 93, 255, 0.5)',
                  transition: 'top 0.1s linear',
                }}
              />
              
              {/* Scan Line Glow */}
              <div 
                className="absolute left-0 right-0 h-20 bg-gradient-to-b from-indigo-500/10 to-transparent pointer-events-none"
                style={{
                  top: `${progress - 10}%`,
                  transition: 'top 0.1s linear',
                }}
              />
            </div>
          </div>

          {/* Right - Processing Status */}
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-semibold text-gray-900 mb-2">
                Scanning document...
              </h2>
              <p className="text-gray-600">
                Our AI is analyzing your document and extracting structured data.
              </p>
            </div>

            {/* Processing Steps */}
            <div className="space-y-3">
              {steps.map((step, index) => (
                <div
                  key={step.id}
                  className={cn(
                    'flex items-center gap-4 p-4 rounded-xl border transition-all',
                    step.completed 
                      ? 'bg-emerald-50 border-emerald-200' 
                      : index === currentStep
                      ? 'bg-indigo-50 border-indigo-200'
                      : 'bg-white border-gray-200'
                  )}
                >
                  <div className={cn(
                    'w-10 h-10 rounded-lg flex items-center justify-center transition-colors',
                    step.completed 
                      ? 'bg-emerald-100 text-emerald-600'
                      : index === currentStep
                      ? 'bg-indigo-100 text-indigo-600'
                      : 'bg-gray-100 text-gray-400'
                  )}>
                    {step.completed ? <Check className="w-5 h-5" /> : step.icon}
                  </div>
                  <span className={cn(
                    'font-medium',
                    step.completed 
                      ? 'text-emerald-700'
                      : index === currentStep
                      ? 'text-indigo-700'
                      : 'text-gray-500'
                  )}>
                    {step.label}
                  </span>
                  {step.completed && (
                    <Check className="w-5 h-5 text-emerald-500 ml-auto" />
                  )}
                </div>
              ))}
            </div>

            {/* Progress Bar */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Extraction progress</span>
                <span className="text-sm font-medium text-gray-900">{progress}%</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-indigo-600 rounded-full transition-all duration-100"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProcessingSection;
