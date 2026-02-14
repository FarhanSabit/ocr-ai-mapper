// PrimeOCR - Type Definitions

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface FieldConfidence {
  level: ConfidenceLevel;
  score: number;
}

export interface ExtractedField {
  value: string;
  confidence: FieldConfidence;
  edited?: boolean;
  originalValue?: string;
}

export type DocumentType = 
  | 'Account Opening Form (AOF)'
  | 'Signature/Transaction Authority Form (STA)'
  | 'Cheque Book Request Form'
  | 'Debit Card Request Form'
  | 'Unknown Document'
  | string;

// API Response Types
export interface ExtractedEntity {
  type: string;
  value: string;
  confidence: number;
  context?: string;
  bbox?: [number, number, number, number];
}

export interface OCRResult {
  documentId: string;
  documentType: DocumentType;
  extractionStatus: 'success' | 'partial' | 'failed' | 'pending' | 'processing';
  confidenceScore: number;
  extractedData: Record<string, ExtractedField>;
  processingMetadata: {
    ocrEngine: 'tesseract' | 'llama_vision' | 'hybrid';
    processedAt: string;
    pagesProcessed: number;
    processingTimeMs?: number;
  };
  rawText?: string;
  entities?: ExtractedEntity[];
  approved?: boolean;
  approvedBy?: string;
  approvedAt?: string;
  cbsSyncStatus?: 'pending' | 'synced' | 'failed';
}

export interface ProcessingJob {
  jobId: string;
  filename: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  createdAt: number;
  updatedAt?: number;
  result?: OCRResult;
}

export interface AccuracyMetrics {
  overallScore: number;
  fieldsExtracted: number;
  highConfidence: number;
  mediumConfidence: number;
  lowConfidence: number;
  needsReview: number;
}

export interface AuditLogEntry {
  id: string;
  documentId: string;
  action: string;
  fieldName?: string;
  originalValue?: string;
  newValue?: string;
  userId: string;
  timestamp: string;
  details?: Record<string, any>;
}

export interface CBSPayload {
  id: string;
  documentId: string;
  type: 'customer' | 'account' | 'service';
  payload: Record<string, any>;
  status: 'pending' | 'sent' | 'acknowledged' | 'failed';
  sentAt?: string;
  retryCount: number;
}

export interface SystemStats {
  documents: {
    total: number;
    pending: number;
    processing: number;
    completed: number;
    failed: number;
    approved: number;
  };
  averageConfidence: number;
  cbsSyncs: number;
}

// Document Types for Forms
export interface AccountOpeningForm {
  customerName: ExtractedField;
  accountNumber: ExtractedField;
  uniqueCustomerId: ExtractedField;
  branchName: ExtractedField;
  titleOfAccount: ExtractedField;
  customerSegment: ExtractedField;
  accountType: ExtractedField;
  currency: ExtractedField;
  operatingInstruction: ExtractedField;
  initialDepositAmount: ExtractedField;
  initialDepositInWords: ExtractedField;
  productName: ExtractedField;
  residentStatus: ExtractedField;
  gender: ExtractedField;
  dateOfBirth: ExtractedField;
  fatherName: ExtractedField;
  motherName: ExtractedField;
  spouseName: ExtractedField;
  tinNumber: ExtractedField;
  nationality: ExtractedField;
  presentAddress: {
    roadVillage: ExtractedField;
    po: ExtractedField;
    thana: ExtractedField;
    district: ExtractedField;
    contactNo: ExtractedField;
    email: ExtractedField;
  };
  permanentAddress: ExtractedField;
  occupation: ExtractedField;
  organization: ExtractedField;
  designation: ExtractedField;
  monthlyIncome: ExtractedField;
  sourceOfFund: ExtractedField;
  idType: ExtractedField;
  idNumber: ExtractedField;
  introducerName: ExtractedField;
  introducerDob: ExtractedField;
  introducerAccountNo: ExtractedField;
  countryOfResidence: ExtractedField;
  countryOfBirth: ExtractedField;
  usResident: ExtractedField;
  usCitizen: ExtractedField;
  nomineeName: ExtractedField;
  nomineeDob: ExtractedField;
  relationship: ExtractedField;
  guardianName: ExtractedField;
  guardianNid: ExtractedField;
  guardianMobile: ExtractedField;
  chequeBookRequested: ExtractedField;
  chequeBookLeaves: ExtractedField;
  chequeBookDeliveryBranch: ExtractedField;
  debitCardRequested: ExtractedField;
  cardType: ExtractedField;
  nameOnCard: ExtractedField;
  cardDeliveryBranch: ExtractedField;
}

export interface ChequeBookRequestForm {
  branchName: ExtractedField;
  date: ExtractedField;
  accountNumber: ExtractedField;
  accountTitle: ExtractedField;
  numberOfLeaves: ExtractedField;
  address: ExtractedField;
  phoneNumber: ExtractedField;
}

export interface DebitCardRequestForm {
  branchName: ExtractedField;
  date: ExtractedField;
  cardType: ExtractedField;
  nameOnCard: ExtractedField;
  accountNumber: ExtractedField;
  customerId: ExtractedField;
}

export interface SignatureTransactionForm {
  branchName: ExtractedField;
  date: ExtractedField;
  customerName: ExtractedField;
  accountNumber: ExtractedField;
  uniqueCustomerId: ExtractedField;
  authorizedSignatories: ExtractedField[];
  operatingInstructions: ExtractedField;
}

export type ExtractedFormData = 
  | AccountOpeningForm 
  | ChequeBookRequestForm 
  | DebitCardRequestForm 
  | SignatureTransactionForm
  | Record<string, ExtractedField>;

// Sample data for demo (fallback when backend is unavailable)
export const sampleAOFData: AccountOpeningForm = {
  customerName: { value: 'RAZWAN ABDULLAH', confidence: { level: 'high', score: 0.96 } },
  accountNumber: { value: '2124162741220', confidence: { level: 'high', score: 0.98 } },
  uniqueCustomerId: { value: '12478004', confidence: { level: 'high', score: 0.97 } },
  branchName: { value: 'AGRABAD BRANCH', confidence: { level: 'medium', score: 0.82 } },
  titleOfAccount: { value: 'RAZWAN ABDULLAH', confidence: { level: 'high', score: 0.95 } },
  customerSegment: { value: 'Priority Banking', confidence: { level: 'high', score: 0.94 } },
  accountType: { value: 'Savings', confidence: { level: 'high', score: 0.96 } },
  currency: { value: 'Taka', confidence: { level: 'high', score: 0.98 } },
  operatingInstruction: { value: 'Individual', confidence: { level: 'high', score: 0.93 } },
  initialDepositAmount: { value: '10,000', confidence: { level: 'high', score: 0.91 } },
  initialDepositInWords: { value: 'TEN THOUSAND ONLY', confidence: { level: 'medium', score: 0.85 } },
  productName: { value: 'PRIME SAVINGS ACCOUNT', confidence: { level: 'high', score: 0.92 } },
  residentStatus: { value: 'Resident', confidence: { level: 'high', score: 0.94 } },
  gender: { value: 'Male', confidence: { level: 'high', score: 0.97 } },
  dateOfBirth: { value: '01-01-2001', confidence: { level: 'high', score: 0.95 } },
  fatherName: { value: 'SALEH MIAH', confidence: { level: 'medium', score: 0.84 } },
  motherName: { value: 'SAGILA BEGUM', confidence: { level: 'medium', score: 0.83 } },
  spouseName: { value: 'N/A', confidence: { level: 'high', score: 0.99 } },
  tinNumber: { value: '1367870052', confidence: { level: 'high', score: 0.96 } },
  nationality: { value: 'Bangladeshi', confidence: { level: 'medium', score: 0.81 } },
  presentAddress: {
    roadVillage: { value: 'RD 23, H#14', confidence: { level: 'medium', score: 0.78 } },
    po: { value: '1141', confidence: { level: 'high', score: 0.95 } },
    thana: { value: 'GULSHAN', confidence: { level: 'high', score: 0.92 } },
    district: { value: 'DHAKA', confidence: { level: 'high', score: 0.97 } },
    contactNo: { value: '01114666456', confidence: { level: 'high', score: 0.94 } },
    email: { value: 'abc@sample.com', confidence: { level: 'high', score: 0.93 } },
  },
  permanentAddress: { value: 'Same as above', confidence: { level: 'high', score: 0.98 } },
  occupation: { value: 'Service', confidence: { level: 'high', score: 0.91 } },
  organization: { value: 'SPO International', confidence: { level: 'medium', score: 0.79 } },
  designation: { value: 'HOD, Accounts', confidence: { level: 'medium', score: 0.76 } },
  monthlyIncome: { value: '150,000', confidence: { level: 'high', score: 0.89 } },
  sourceOfFund: { value: 'Salary', confidence: { level: 'high', score: 0.94 } },
  idType: { value: 'NID', confidence: { level: 'high', score: 0.97 } },
  idNumber: { value: '5216617450', confidence: { level: 'high', score: 0.96 } },
  introducerName: { value: 'SALMA BEGUM', confidence: { level: 'medium', score: 0.80 } },
  introducerDob: { value: '01-01-1978', confidence: { level: 'medium', score: 0.82 } },
  introducerAccountNo: { value: '211542000011', confidence: { level: 'high', score: 0.94 } },
  countryOfResidence: { value: 'BANGLADESH', confidence: { level: 'high', score: 0.95 } },
  countryOfBirth: { value: 'BANGLADESH', confidence: { level: 'high', score: 0.96 } },
  usResident: { value: 'No', confidence: { level: 'high', score: 0.98 } },
  usCitizen: { value: 'No', confidence: { level: 'high', score: 0.98 } },
  nomineeName: { value: 'NASIMA BEGUM', confidence: { level: 'medium', score: 0.83 } },
  nomineeDob: { value: '01-01-1999', confidence: { level: 'medium', score: 0.81 } },
  relationship: { value: 'FRIEND', confidence: { level: 'high', score: 0.90 } },
  guardianName: { value: 'MD ABDUL', confidence: { level: 'medium', score: 0.77 } },
  guardianNid: { value: '1234567800', confidence: { level: 'high', score: 0.93 } },
  guardianMobile: { value: '01825456789', confidence: { level: 'high', score: 0.92 } },
  chequeBookRequested: { value: 'Yes', confidence: { level: 'high', score: 0.96 } },
  chequeBookLeaves: { value: '20', confidence: { level: 'high', score: 0.95 } },
  chequeBookDeliveryBranch: { value: 'AGRABAD', confidence: { level: 'high', score: 0.94 } },
  debitCardRequested: { value: 'Yes', confidence: { level: 'high', score: 0.97 } },
  cardType: { value: 'VISA', confidence: { level: 'high', score: 0.98 } },
  nameOnCard: { value: 'RAZWAN ABDULLAH', confidence: { level: 'high', score: 0.95 } },
  cardDeliveryBranch: { value: 'AGRABAD', confidence: { level: 'high', score: 0.93 } },
};

export const sampleChequeBookData: ChequeBookRequestForm = {
  branchName: { value: 'Gulshan Branch, Dhaka', confidence: { level: 'high', score: 0.94 } },
  date: { value: '14-03-2024', confidence: { level: 'high', score: 0.96 } },
  accountNumber: { value: '2118211033324', confidence: { level: 'high', score: 0.97 } },
  accountTitle: { value: 'Faria Khan Pinash', confidence: { level: 'medium', score: 0.84 } },
  numberOfLeaves: { value: '20', confidence: { level: 'high', score: 0.95 } },
  address: { value: '205/3, Apt-3B, Taj Lane, Middle Paikpara, Mirpur, Dhaka', confidence: { level: 'low', score: 0.68 } },
  phoneNumber: { value: '01760505649', confidence: { level: 'high', score: 0.93 } },
};

export const sampleDebitCardData: DebitCardRequestForm = {
  branchName: { value: 'Gulshan Branch, Dhaka', confidence: { level: 'high', score: 0.95 } },
  date: { value: '14-03-2024', confidence: { level: 'high', score: 0.96 } },
  cardType: { value: 'Master Card', confidence: { level: 'high', score: 0.97 } },
  nameOnCard: { value: 'FARIA KHAN PINASH', confidence: { level: 'high', score: 0.94 } },
  accountNumber: { value: '2118211033324', confidence: { level: 'high', score: 0.96 } },
  customerId: { value: '2442250', confidence: { level: 'high', score: 0.95 } },
};
