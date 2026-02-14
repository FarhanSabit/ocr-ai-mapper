import React from 'react';
import { Check, Calendar, Mail, ArrowRight } from 'lucide-react';
// SuccessSection - No additional imports needed

interface SuccessSectionProps {
  onScheduleDemo: () => void;
  onEmail: () => void;
  onNewDocument?: () => void;
}

export const SuccessSection: React.FC<SuccessSectionProps> = ({ onScheduleDemo, onEmail }) => {
  return (
    <div className="min-h-screen bg-[#0B0D10] relative overflow-hidden flex items-center justify-center">
      {/* Grain Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%' height='100%' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/20 via-transparent to-purple-900/20 pointer-events-none" />

      <div className="relative z-10 w-full max-w-2xl px-6">
        <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-12 text-center">
          {/* Success Icon */}
          <div className="w-24 h-24 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-8">
            <Check className="w-12 h-12 text-white" />
          </div>

          {/* Content */}
          <h2 className="text-4xl font-semibold text-white mb-4">
            Export complete
          </h2>
          <p className="text-gray-400 text-lg mb-8 max-w-md mx-auto">
            Your document has been saved. Want to integrate this into your workflow? Let's talk.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <button
              onClick={onScheduleDemo}
              className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-8 py-4 rounded-xl transition-all hover:shadow-lg hover:shadow-indigo-500/25"
            >
              <Calendar className="w-5 h-5" />
              Schedule a demo
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onEmail}
              className="inline-flex items-center justify-center gap-2 border border-gray-600 text-white hover:border-gray-500 hover:bg-white/5 font-medium px-8 py-4 rounded-xl transition-all"
            >
              <Mail className="w-5 h-5" />
              Email us
            </button>
          </div>

          {/* Features */}
          <div className="grid grid-cols-3 gap-6 mb-12">
            <div className="text-center">
              <div className="text-2xl font-bold text-white mb-1">70-80%</div>
              <div className="text-sm text-gray-500">Faster Processing</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white mb-1">99.2%</div>
              <div className="text-sm text-gray-500">Accuracy Rate</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white mb-1">Local</div>
              <div className="text-sm text-gray-500">Data Processing</div>
            </div>
          </div>

          {/* Footer */}
          <div className="pt-8 border-t border-white/10">
            <div className="flex items-center justify-center gap-6 text-sm text-gray-500">
              <span>© 2026 PrimeOCR</span>
              <span className="w-1 h-1 bg-gray-600 rounded-full" />
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <span className="w-1 h-1 bg-gray-600 rounded-full" />
              <a href="#" className="hover:text-white transition-colors">Terms</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuccessSection;
