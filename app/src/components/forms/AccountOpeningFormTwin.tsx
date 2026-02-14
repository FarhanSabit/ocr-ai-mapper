import React from 'react';
import type { ExtractedField, FieldConfidence, AccountOpeningForm } from '@/types';
import { cn } from '@/lib/utils';
import { Check, AlertTriangle, AlertCircle } from 'lucide-react';

interface FieldProps {
  label: string;
  field?: ExtractedField;
  onClick?: () => void;
  isActive?: boolean;
}

const ConfidenceBadge: React.FC<{ confidence: FieldConfidence }> = ({ confidence }) => {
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
      styles[confidence.level]
    )}>
      {icons[confidence.level]}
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

  if (!field) {
    return (
      <div className="p-3 rounded-lg border bg-gray-50 border-gray-200">
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
            {label}
          </label>
        </div>
        <div className="text-sm font-medium text-gray-500">-</div>
      </div>
    );
  }

  return (
    <div 
      onClick={onClick}
      className={cn(
        'p-3 rounded-lg border transition-all cursor-pointer hover:shadow-md',
        confidenceBg[field.confidence.level],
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
      {field.edited && (
        <div className="mt-1 text-xs text-indigo-600">
          Edited from: {field.originalValue}
        </div>
      )}
    </div>
  );
};

interface AccountOpeningFormTwinProps {
  data: AccountOpeningForm;
  onFieldClick?: (fieldPath: string, field: ExtractedField) => void;
  activeFieldPath?: string | null;
}

export const AccountOpeningFormTwin: React.FC<AccountOpeningFormTwinProps> = ({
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
            <h2 className="text-xl font-semibold text-white">Account Opening Form</h2>
            <p className="text-indigo-200 text-sm mt-0.5">Personal Account - Digital Twin</p>
          </div>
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

      <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
        {/* Basic Info */}
        <section>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
            Customer Information
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="Customer Name"
              field={data.customerName}
              onClick={() => handleFieldClick('customerName', data.customerName)}
              isActive={activeFieldPath === 'customerName'}
            />
            <FormField
              label="Account Number"
              field={data.accountNumber}
              onClick={() => handleFieldClick('accountNumber', data.accountNumber)}
              isActive={activeFieldPath === 'accountNumber'}
            />
            <FormField
              label="Unique Customer ID"
              field={data.uniqueCustomerId}
              onClick={() => handleFieldClick('uniqueCustomerId', data.uniqueCustomerId)}
              isActive={activeFieldPath === 'uniqueCustomerId'}
            />
            <FormField
              label="Branch Name"
              field={data.branchName}
              onClick={() => handleFieldClick('branchName', data.branchName)}
              isActive={activeFieldPath === 'branchName'}
            />
          </div>
        </section>

        {/* Account Details */}
        <section>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
            Account Details
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="Title of Account"
              field={data.titleOfAccount}
              onClick={() => handleFieldClick('titleOfAccount', data.titleOfAccount)}
              isActive={activeFieldPath === 'titleOfAccount'}
            />
            <FormField
              label="Customer Segment"
              field={data.customerSegment}
              onClick={() => handleFieldClick('customerSegment', data.customerSegment)}
              isActive={activeFieldPath === 'customerSegment'}
            />
            <FormField
              label="Account Type"
              field={data.accountType}
              onClick={() => handleFieldClick('accountType', data.accountType)}
              isActive={activeFieldPath === 'accountType'}
            />
            <FormField
              label="Currency"
              field={data.currency}
              onClick={() => handleFieldClick('currency', data.currency)}
              isActive={activeFieldPath === 'currency'}
            />
            <FormField
              label="Operating Instruction"
              field={data.operatingInstruction}
              onClick={() => handleFieldClick('operatingInstruction', data.operatingInstruction)}
              isActive={activeFieldPath === 'operatingInstruction'}
            />
            <FormField
              label="Product Name"
              field={data.productName}
              onClick={() => handleFieldClick('productName', data.productName)}
              isActive={activeFieldPath === 'productName'}
            />
            <FormField
              label="Initial Deposit"
              field={data.initialDepositAmount}
              onClick={() => handleFieldClick('initialDepositAmount', data.initialDepositAmount)}
              isActive={activeFieldPath === 'initialDepositAmount'}
            />
            <FormField
              label="Amount in Words"
              field={data.initialDepositInWords}
              onClick={() => handleFieldClick('initialDepositInWords', data.initialDepositInWords)}
              isActive={activeFieldPath === 'initialDepositInWords'}
            />
          </div>
        </section>

        {/* Personal Information */}
        <section>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
            Personal Information
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="Resident Status"
              field={data.residentStatus}
              onClick={() => handleFieldClick('residentStatus', data.residentStatus)}
              isActive={activeFieldPath === 'residentStatus'}
            />
            <FormField
              label="Gender"
              field={data.gender}
              onClick={() => handleFieldClick('gender', data.gender)}
              isActive={activeFieldPath === 'gender'}
            />
            <FormField
              label="Date of Birth"
              field={data.dateOfBirth}
              onClick={() => handleFieldClick('dateOfBirth', data.dateOfBirth)}
              isActive={activeFieldPath === 'dateOfBirth'}
            />
            <FormField
              label="TIN Number"
              field={data.tinNumber}
              onClick={() => handleFieldClick('tinNumber', data.tinNumber)}
              isActive={activeFieldPath === 'tinNumber'}
            />
            <FormField
              label="Nationality"
              field={data.nationality}
              onClick={() => handleFieldClick('nationality', data.nationality)}
              isActive={activeFieldPath === 'nationality'}
            />
            <FormField
              label="Father's Name"
              field={data.fatherName}
              onClick={() => handleFieldClick('fatherName', data.fatherName)}
              isActive={activeFieldPath === 'fatherName'}
            />
            <FormField
              label="Mother's Name"
              field={data.motherName}
              onClick={() => handleFieldClick('motherName', data.motherName)}
              isActive={activeFieldPath === 'motherName'}
            />
            <FormField
              label="Spouse's Name"
              field={data.spouseName}
              onClick={() => handleFieldClick('spouseName', data.spouseName)}
              isActive={activeFieldPath === 'spouseName'}
            />
          </div>
        </section>

        {/* Address */}
        <section>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
            Present Address
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="Road/Village"
              field={data.presentAddress?.roadVillage}
              onClick={() => handleFieldClick('presentAddress.roadVillage', data.presentAddress?.roadVillage)}
              isActive={activeFieldPath === 'presentAddress.roadVillage'}
            />
            <FormField
              label="P.O."
              field={data.presentAddress?.po}
              onClick={() => handleFieldClick('presentAddress.po', data.presentAddress?.po)}
              isActive={activeFieldPath === 'presentAddress.po'}
            />
            <FormField
              label="Thana"
              field={data.presentAddress?.thana}
              onClick={() => handleFieldClick('presentAddress.thana', data.presentAddress?.thana)}
              isActive={activeFieldPath === 'presentAddress.thana'}
            />
            <FormField
              label="District"
              field={data.presentAddress?.district}
              onClick={() => handleFieldClick('presentAddress.district', data.presentAddress?.district)}
              isActive={activeFieldPath === 'presentAddress.district'}
            />
            <FormField
              label="Contact No"
              field={data.presentAddress?.contactNo}
              onClick={() => handleFieldClick('presentAddress.contactNo', data.presentAddress?.contactNo)}
              isActive={activeFieldPath === 'presentAddress.contactNo'}
            />
            <FormField
              label="Email"
              field={data.presentAddress?.email}
              onClick={() => handleFieldClick('presentAddress.email', data.presentAddress?.email)}
              isActive={activeFieldPath === 'presentAddress.email'}
            />
          </div>
        </section>

        {/* Employment */}
        <section>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
            Employment & Income
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="Occupation"
              field={data.occupation}
              onClick={() => handleFieldClick('occupation', data.occupation)}
              isActive={activeFieldPath === 'occupation'}
            />
            <FormField
              label="Organization"
              field={data.organization}
              onClick={() => handleFieldClick('organization', data.organization)}
              isActive={activeFieldPath === 'organization'}
            />
            <FormField
              label="Designation"
              field={data.designation}
              onClick={() => handleFieldClick('designation', data.designation)}
              isActive={activeFieldPath === 'designation'}
            />
            <FormField
              label="Monthly Income"
              field={data.monthlyIncome}
              onClick={() => handleFieldClick('monthlyIncome', data.monthlyIncome)}
              isActive={activeFieldPath === 'monthlyIncome'}
            />
            <FormField
              label="Source of Fund"
              field={data.sourceOfFund}
              onClick={() => handleFieldClick('sourceOfFund', data.sourceOfFund)}
              isActive={activeFieldPath === 'sourceOfFund'}
            />
          </div>
        </section>

        {/* Identification */}
        <section>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
            Identification
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="ID Type"
              field={data.idType}
              onClick={() => handleFieldClick('idType', data.idType)}
              isActive={activeFieldPath === 'idType'}
            />
            <FormField
              label="ID Number"
              field={data.idNumber}
              onClick={() => handleFieldClick('idNumber', data.idNumber)}
              isActive={activeFieldPath === 'idNumber'}
            />
            <FormField
              label="Introducer Name"
              field={data.introducerName}
              onClick={() => handleFieldClick('introducerName', data.introducerName)}
              isActive={activeFieldPath === 'introducerName'}
            />
            <FormField
              label="Introducer DOB"
              field={data.introducerDob}
              onClick={() => handleFieldClick('introducerDob', data.introducerDob)}
              isActive={activeFieldPath === 'introducerDob'}
            />
            <FormField
              label="Introducer Account"
              field={data.introducerAccountNo}
              onClick={() => handleFieldClick('introducerAccountNo', data.introducerAccountNo)}
              isActive={activeFieldPath === 'introducerAccountNo'}
            />
          </div>
        </section>

        {/* Nominee */}
        <section>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
            Nominee Information
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="Nominee Name"
              field={data.nomineeName}
              onClick={() => handleFieldClick('nomineeName', data.nomineeName)}
              isActive={activeFieldPath === 'nomineeName'}
            />
            <FormField
              label="Nominee DOB"
              field={data.nomineeDob}
              onClick={() => handleFieldClick('nomineeDob', data.nomineeDob)}
              isActive={activeFieldPath === 'nomineeDob'}
            />
            <FormField
              label="Relationship"
              field={data.relationship}
              onClick={() => handleFieldClick('relationship', data.relationship)}
              isActive={activeFieldPath === 'relationship'}
            />
            <FormField
              label="Guardian Name"
              field={data.guardianName}
              onClick={() => handleFieldClick('guardianName', data.guardianName)}
              isActive={activeFieldPath === 'guardianName'}
            />
            <FormField
              label="Guardian NID"
              field={data.guardianNid}
              onClick={() => handleFieldClick('guardianNid', data.guardianNid)}
              isActive={activeFieldPath === 'guardianNid'}
            />
            <FormField
              label="Guardian Mobile"
              field={data.guardianMobile}
              onClick={() => handleFieldClick('guardianMobile', data.guardianMobile)}
              isActive={activeFieldPath === 'guardianMobile'}
            />
          </div>
        </section>

        {/* Service Requests */}
        <section>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
            Service Requests
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="Cheque Book Requested"
              field={data.chequeBookRequested}
              onClick={() => handleFieldClick('chequeBookRequested', data.chequeBookRequested)}
              isActive={activeFieldPath === 'chequeBookRequested'}
            />
            <FormField
              label="Cheque Book Leaves"
              field={data.chequeBookLeaves}
              onClick={() => handleFieldClick('chequeBookLeaves', data.chequeBookLeaves)}
              isActive={activeFieldPath === 'chequeBookLeaves'}
            />
            <FormField
              label="Delivery Branch"
              field={data.chequeBookDeliveryBranch}
              onClick={() => handleFieldClick('chequeBookDeliveryBranch', data.chequeBookDeliveryBranch)}
              isActive={activeFieldPath === 'chequeBookDeliveryBranch'}
            />
            <FormField
              label="Debit Card Requested"
              field={data.debitCardRequested}
              onClick={() => handleFieldClick('debitCardRequested', data.debitCardRequested)}
              isActive={activeFieldPath === 'debitCardRequested'}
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
      </div>
    </div>
  );
};

export default AccountOpeningFormTwin;