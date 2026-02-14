import React, { useState } from 'react';
import { RotateCcw, Save, ArrowRight, Edit3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { OCRResult, ExtractedField, AccountOpeningForm } from '@/types';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

interface EditSectionProps {
  result: OCRResult;
  onSave: (updatedResult: OCRResult) => void;
  onProceed: () => void;
}

export const EditSection: React.FC<EditSectionProps> = ({ result, onSave, onProceed }) => {
  const [editedData, setEditedData] = useState(result.extractedData);
  const [activeField, setActiveField] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  const handleFieldChange = (path: string, value: string) => {
    const paths = path.split('.');
    const newData = { ...editedData };
    let current: any = newData;
    
    for (let i = 0; i < paths.length - 1; i++) {
      current = current[paths[i]];
    }
    
    const lastKey = paths[paths.length - 1];
    if (current[lastKey]) {
      current[lastKey] = {
        ...current[lastKey],
        value,
        edited: true,
        originalValue: current[lastKey].originalValue || current[lastKey].value,
      };
    }
    
    setEditedData(newData);
    setHasChanges(true);
  };

  const handleSave = () => {
    onSave({
      ...result,
      extractedData: editedData,
    });
    setHasChanges(false);
  };

  const handleReset = () => {
    setEditedData(result.extractedData);
    setHasChanges(false);
    setActiveField(null);
  };

  const renderEditableField = (path: string, field: ExtractedField, label: string) => {
    const isActive = activeField === path;
    
    return (
      <div 
        key={path}
        onClick={() => setActiveField(path)}
        className={cn(
          'p-4 rounded-lg border transition-all cursor-pointer',
          isActive 
            ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-500 ring-offset-2'
            : 'border-gray-200 hover:border-gray-300 bg-white',
          field.edited && 'border-indigo-400 bg-indigo-50/30'
        )}
      >
        <Label className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2 block">
          {label}
        </Label>
        {isActive ? (
          <Input
            value={field.value}
            onChange={(e) => handleFieldChange(path, e.target.value)}
            onBlur={() => setActiveField(null)}
            autoFocus
            className="bg-white"
          />
        ) : (
          <div className="flex items-center justify-between">
            <span className={cn(
              'text-sm font-medium',
              field.edited ? 'text-indigo-700' : 'text-gray-900'
            )}>
              {field.value || '-'}
            </span>
            <Edit3 className="w-4 h-4 text-gray-400" />
          </div>
        )}
        {field.edited && (
          <div className="mt-2 text-xs text-indigo-600 flex items-center gap-1">
            <span>Edited from: {field.originalValue}</span>
          </div>
        )}
      </div>
    );
  };

  const renderForm = () => {
    const data = editedData as unknown as AccountOpeningForm;
    
    return (
      <div className="space-y-6">
        {/* Customer Information */}
        <section>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
            Customer Information
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {renderEditableField('customerName', data.customerName, 'Customer Name')}
            {renderEditableField('accountNumber', data.accountNumber, 'Account Number')}
            {renderEditableField('uniqueCustomerId', data.uniqueCustomerId, 'Unique Customer ID')}
            {renderEditableField('branchName', data.branchName, 'Branch Name')}
          </div>
        </section>

        {/* Account Details */}
        <section>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
            Account Details
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {renderEditableField('titleOfAccount', data.titleOfAccount, 'Title of Account')}
            {renderEditableField('customerSegment', data.customerSegment, 'Customer Segment')}
            {renderEditableField('accountType', data.accountType, 'Account Type')}
            {renderEditableField('currency', data.currency, 'Currency')}
            {renderEditableField('operatingInstruction', data.operatingInstruction, 'Operating Instruction')}
            {renderEditableField('productName', data.productName, 'Product Name')}
            {renderEditableField('initialDepositAmount', data.initialDepositAmount, 'Initial Deposit')}
            {renderEditableField('initialDepositInWords', data.initialDepositInWords, 'Amount in Words')}
          </div>
        </section>

        {/* Personal Information */}
        <section>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
            Personal Information
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {renderEditableField('residentStatus', data.residentStatus, 'Resident Status')}
            {renderEditableField('gender', data.gender, 'Gender')}
            {renderEditableField('dateOfBirth', data.dateOfBirth, 'Date of Birth')}
            {renderEditableField('tinNumber', data.tinNumber, 'TIN Number')}
            {renderEditableField('nationality', data.nationality, 'Nationality')}
            {renderEditableField('fatherName', data.fatherName, "Father's Name")}
            {renderEditableField('motherName', data.motherName, "Mother's Name")}
            {renderEditableField('spouseName', data.spouseName, "Spouse's Name")}
          </div>
        </section>

        {/* Present Address */}
        <section>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
            Present Address
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {renderEditableField('presentAddress.roadVillage', data.presentAddress.roadVillage, 'Road/Village')}
            {renderEditableField('presentAddress.po', data.presentAddress.po, 'P.O.')}
            {renderEditableField('presentAddress.thana', data.presentAddress.thana, 'Thana')}
            {renderEditableField('presentAddress.district', data.presentAddress.district, 'District')}
            {renderEditableField('presentAddress.contactNo', data.presentAddress.contactNo, 'Contact No')}
            {renderEditableField('presentAddress.email', data.presentAddress.email, 'Email')}
          </div>
        </section>

        {/* Employment */}
        <section>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
            Employment & Income
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {renderEditableField('occupation', data.occupation, 'Occupation')}
            {renderEditableField('organization', data.organization, 'Organization')}
            {renderEditableField('designation', data.designation, 'Designation')}
            {renderEditableField('monthlyIncome', data.monthlyIncome, 'Monthly Income')}
            {renderEditableField('sourceOfFund', data.sourceOfFund, 'Source of Fund')}
          </div>
        </section>

        {/* Identification */}
        <section>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
            Identification
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {renderEditableField('idType', data.idType, 'ID Type')}
            {renderEditableField('idNumber', data.idNumber, 'ID Number')}
            {renderEditableField('introducerName', data.introducerName, 'Introducer Name')}
            {renderEditableField('introducerDob', data.introducerDob, 'Introducer DOB')}
            {renderEditableField('introducerAccountNo', data.introducerAccountNo, 'Introducer Account')}
          </div>
        </section>

        {/* Nominee */}
        <section>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
            Nominee Information
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {renderEditableField('nomineeName', data.nomineeName, 'Nominee Name')}
            {renderEditableField('nomineeDob', data.nomineeDob, 'Nominee DOB')}
            {renderEditableField('relationship', data.relationship, 'Relationship')}
            {renderEditableField('guardianName', data.guardianName, 'Guardian Name')}
            {renderEditableField('guardianNid', data.guardianNid, 'Guardian NID')}
            {renderEditableField('guardianMobile', data.guardianMobile, 'Guardian Mobile')}
          </div>
        </section>

        {/* Service Requests */}
        <section>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
            Service Requests
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {renderEditableField('chequeBookRequested', data.chequeBookRequested, 'Cheque Book Requested')}
            {renderEditableField('chequeBookLeaves', data.chequeBookLeaves, 'Cheque Book Leaves')}
            {renderEditableField('chequeBookDeliveryBranch', data.chequeBookDeliveryBranch, 'Delivery Branch')}
            {renderEditableField('debitCardRequested', data.debitCardRequested, 'Debit Card Requested')}
            {renderEditableField('cardType', data.cardType, 'Card Type')}
            {renderEditableField('nameOnCard', data.nameOnCard, 'Name on Card')}
          </div>
        </section>
      </div>
    );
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
          {/* Left - Editable Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 py-4">
                <h2 className="text-xl font-semibold text-white">Edit Fields</h2>
                <p className="text-indigo-200 text-sm mt-0.5">
                  Tap any field to correct. Changes are tracked.
                </p>
              </div>
              <div className="p-6 max-h-[70vh] overflow-y-auto">
                {renderForm()}
              </div>
            </div>
          </div>

          {/* Right - Edit Panel */}
          <div className="space-y-6">
            {/* Actions Card */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 sticky top-6">
              <div className="flex items-center gap-2 mb-4">
                <Edit3 className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-semibold text-gray-900">Edit Mode</h3>
              </div>
              <p className="text-gray-600 text-sm mb-6">
                Review and correct any fields that need attention. All changes are tracked.
              </p>

              <div className="space-y-3">
                <Button
                  onClick={handleSave}
                  disabled={!hasChanges}
                  className={cn(
                    'w-full inline-flex items-center justify-center gap-2',
                    hasChanges
                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  )}
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </Button>

                <Button
                  onClick={handleReset}
                  variant="outline"
                  className="w-full inline-flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset
                </Button>

                <div className="pt-4 border-t border-gray-200">
                  <Button
                    onClick={onProceed}
                    className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    Proceed to Dashboard
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {hasChanges && (
                <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-sm text-amber-700 flex items-center gap-2">
                    <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                    Unsaved changes
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditSection;
