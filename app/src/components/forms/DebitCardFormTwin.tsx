import React from 'react';
import type { DebitCardRequestForm, ExtractedField } from '@/types';
import { cn } from '@/lib/utils';
import { Check, AlertTriangle, AlertCircle, CreditCard } from 'lucide-react';

interface FieldProps {
  label: string;
  field: ExtractedField;
  onClick?: () => void;
  isActive?: boolean;
}

const ConfidenceBadge: React.FC<{ confidence: { level: string; score: number } }> = ({ confidence }) => {
  const icons = {
    high: <Check className="w-3 h-3" />,
    medium: <AlertTriangle className="w-3 h-3" />,
    low: <AlertCircle className="w-3 h-3" />,
  };

  const styles = {
    high: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    medium: 'bg-amber-100 text-amber-700 border-amber-200',
    low: 'bg-rose-100 text-rose-700 border-rose-200',
  };

  return (
    <span className={cn(
      'inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full border',
      styles[confidence.level as keyof typeof styles]
    )}>
      {icons[confidence.level as keyof typeof icons]}
      {Math.round(confidence.score * 100)}%
    </span>
  );
};

const FormField: React.FC<FieldProps> = ({ label, field, onClick, isActive }) => {
  const confidenceBg = {
    high: 'bg-emerald-50/50 border-emerald-200',
    medium: 'bg-amber-50/50 border-amber-200',
    low: 'bg-rose-50/50 border-rose-200',
  };

  return (
    <div 
      onClick={onClick}
      className={cn(
        'p-3 rounded-lg border transition-all cursor-pointer hover:shadow-md',
        confidenceBg[field.confidence.level as keyof typeof confidenceBg],
        isActive && 'ring-2 ring-indigo-500 ring-offset-2',
        field.edited && 'border-indigo-400 bg-indigo-50/30'
      )}
    >
      <div className="flex items-center justify-between mb-1">
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
          {label}
        </label>
        <ConfidenceBadge confidence={field.confidence} />
      </div>
      <div className={cn(
        'text-sm font-medium text-gray-900',
        field.edited && 'text-indigo-700'
      )}>
        {field.value || '-'}
      </div>
    </div>
  );
};

interface DebitCardFormTwinProps {
  data: DebitCardRequestForm;
  onFieldClick?: (fieldPath: string, field: ExtractedField) => void;
  activeFieldPath?: string | null;
}

export const DebitCardFormTwin: React.FC<DebitCardFormTwinProps> = ({
  data,
  onFieldClick,
  activeFieldPath,
}) => {
  const handleFieldClick = (path: string, field: ExtractedField) => {
    onFieldClick?.(path, field);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">Debit Card Request Form</h2>
            <p className="text-indigo-200 text-sm mt-0.5">Digital Twin</p>
          </div>
          <div className="flex items-center gap-3">
            <CreditCard className="w-8 h-8 text-white/80" />
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">P</span>
              </div>
              <div className="text-right">
                <div className="text-white font-medium">Prime Bank</div>
                <div className="text-indigo-200 text-xs">PLC</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Card Details */}
        <section>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
            Card Details
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="Branch Name"
              field={data.branchName}
              onClick={() => handleFieldClick('branchName', data.branchName)}
              isActive={activeFieldPath === 'branchName'}
            />
            <FormField
              label="Date"
              field={data.date}
              onClick={() => handleFieldClick('date', data.date)}
              isActive={activeFieldPath === 'date'}
            />
            <FormField
              label="Card Type"
              field={data.cardType}
              onClick={() => handleFieldClick('cardType', data.cardType)}
              isActive={activeFieldPath === 'cardType'}
            />
            <FormField
              label="Name on Card"
              field={data.nameOnCard}
              onClick={() => handleFieldClick('nameOnCard', data.nameOnCard)}
              isActive={activeFieldPath === 'nameOnCard'}
            />
          </div>
        </section>

        {/* Account Information */}
        <section>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
            Account Information
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="Account Number"
              field={data.accountNumber}
              onClick={() => handleFieldClick('accountNumber', data.accountNumber)}
              isActive={activeFieldPath === 'accountNumber'}
            />
            <FormField
              label="Customer ID"
              field={data.customerId}
              onClick={() => handleFieldClick('customerId', data.customerId)}
              isActive={activeFieldPath === 'customerId'}
            />
          </div>
        </section>

        {/* Card Preview */}
        <section>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
            Card Preview
          </h3>
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl p-6 text-white shadow-lg max-w-sm">
            <div className="flex items-center justify-between mb-8">
              <div className="text-lg font-bold">Prime Bank</div>
              <CreditCard className="w-8 h-8 opacity-80" />
            </div>
            <div className="mb-6">
              <div className="text-xs opacity-70 mb-1">Card Holder</div>
              <div className="font-mono text-lg tracking-wider">
                {data.nameOnCard.value || 'NAME ON CARD'}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs opacity-70 mb-1">Card Type</div>
                <div className="font-medium">{data.cardType.value || 'VISA'}</div>
              </div>
              <div className="text-right">
                <div className="text-xs opacity-70 mb-1">Valid Thru</div>
                <div className="font-mono">MM/YY</div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default DebitCardFormTwin;
