import React, { useState, useCallback } from 'react';
import { UploadSection } from '@/components/sections/UploadSection';
import { ProcessingSection } from '@/components/sections/ProcessingSection';
import { ReviewSection } from '@/components/sections/ReviewSection';
import { EditSection } from '@/components/sections/EditSection';
import { DashboardSection } from '@/components/sections/DashboardSection';
import { ExportSection } from '@/components/sections/ExportSection';
import { SuccessSection } from '@/components/sections/SuccessSection';
import { BatchProcessingSection } from '@/components/sections/BatchProcessingSection';
import { DatabaseView } from '@/components/sections/DatabaseView';
import { Toaster, toast } from 'sonner';
import { 
  uploadDocument, 
  getDocument, 
  editDocument, 
  approveDocument,
  syncToCBS,
  pollDocumentStatus 
} from '@/lib/api';
import type { OCRResult } from '@/types';

type AppState = 
  | 'upload' 
  | 'processing' 
  | 'review' 
  | 'edit' 
  | 'dashboard' 
  | 'export' 
  | 'success'
  | 'batch'
  | 'database';

// Convert API document to OCRResult format
const convertToOCRResult = (doc: any): OCRResult => {
  const extractedData = doc.extracted_data || {};
  const formData = extractedData.form_data || {};
  
  // Convert form data to the expected format
  const convertedData: any = {};
  Object.entries(formData).forEach(([key, value]: [string, any]) => {
    convertedData[key] = {
      value: value?.value || '',
      confidence: {
        level: value?.confidence?.level || 'low',
        score: value?.confidence?.score || 0,
      },
      edited: value?.edited || false,
      originalValue: value?.original_value,
    };
  });
  
  return {
    documentId: doc.id,
    documentType: doc.document_type || 'Unknown',
    extractionStatus: doc.status === 'completed' ? 'success' : doc.status,
    confidenceScore: doc.confidence_score || 0,
    extractedData: convertedData,
    processingMetadata: {
      ocrEngine: 'tesseract',
      processedAt: doc.processed_at || new Date().toISOString(),
      pagesProcessed: 1,
    },
    rawText: doc.raw_text,
    entities: extractedData.entities || [],
    approved: doc.approved,
    approvedBy: doc.approved_by,
    approvedAt: doc.approved_at,
    cbsSyncStatus: doc.cbs_sync_status,
  };
};

function App() {
  const [appState, setAppState] = useState<AppState>('upload');
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [currentDocId, setCurrentDocId] = useState<string | null>(null);
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null);
  const [activeFieldPath, setActiveFieldPath] = useState<string | null>(null);
  const [, setIsPolling] = useState(false);

  // Handle file selection - REAL OCR
  const handleFileSelect = useCallback(async (file: File) => {
    setCurrentFile(file);
    setAppState('processing');
    setIsPolling(true);
    
    try {
      // Upload and start OCR
      const uploadResult = await uploadDocument(file);
      setCurrentDocId(uploadResult.document_id);
      
      toast.info('Document uploaded. Starting OCR processing...');
      
      // Poll for completion
      pollDocumentStatus(
        uploadResult.document_id,
        (doc) => {
          // On update
          if (doc.status === 'processing') {
            toast.info('Processing document...', { id: 'processing' });
          }
        },
        (doc) => {
          // On complete
          setIsPolling(false);
          if (doc.status === 'completed') {
            const result = convertToOCRResult(doc);
            setOcrResult(result);
            toast.success('OCR processing complete!', { id: 'processing' });
            setAppState('review');
          } else {
            toast.error('OCR processing failed');
            setAppState('upload');
          }
        },
        (error) => {
          // On error
          setIsPolling(false);
          toast.error(`Processing error: ${error.message}`);
          setAppState('upload');
        }
      );
    } catch (error: any) {
      setIsPolling(false);
      toast.error(`Upload failed: ${error.message}`);
      setAppState('upload');
    }
  }, []);

  // Handle sample click - use a demo document
  const handleSampleClick = useCallback(async () => {
    // Create a demo file
    const mockFile = new File([''], 'sample_document.pdf', { type: 'application/pdf' });
    await handleFileSelect(mockFile);
  }, [handleFileSelect]);

  // Handle review confirm
  const handleReviewConfirm = useCallback(() => {
    setAppState('edit');
  }, []);

  // Handle field click in review
  const handleFieldClick = useCallback((fieldPath: string) => {
    setActiveFieldPath(fieldPath);
  }, []);

  // Handle save in edit mode - REAL API CALL
  const handleSaveEdit = useCallback(async (updatedResult: OCRResult) => {
    if (!currentDocId) return;
    
    try {
      // Convert updated data to field updates
      const fieldUpdates: Record<string, string> = {};
      Object.entries(updatedResult.extractedData).forEach(([key, value]: [string, any]) => {
        if (value?.edited) {
          fieldUpdates[key] = value.value;
        }
      });
      
      if (Object.keys(fieldUpdates).length > 0) {
        await editDocument(currentDocId, fieldUpdates);
        toast.success('Changes saved to database');
      }
      
      // Refresh document data
      const doc = await getDocument(currentDocId);
      setOcrResult(convertToOCRResult(doc));
    } catch (error: any) {
      toast.error(`Save failed: ${error.message}`);
    }
  }, [currentDocId]);

  // Handle proceed from edit
  const handleProceedFromEdit = useCallback(() => {
    setAppState('dashboard');
  }, []);

  // Handle proceed from dashboard
  const handleProceedFromDashboard = useCallback(async () => {
    if (!currentDocId) return;
    
    try {
      // Approve document
      await approveDocument(currentDocId);
      toast.success('Document approved');
      
      // Refresh data
      const doc = await getDocument(currentDocId);
      setOcrResult(convertToOCRResult(doc));
      
      setAppState('export');
    } catch (error: any) {
      toast.error(`Approval failed: ${error.message}`);
    }
  }, [currentDocId]);

  // Handle back from export
  const handleBackFromExport = useCallback(() => {
    setAppState('dashboard');
  }, []);

  // Handle CBS sync
  const handleCBSSync = useCallback(async () => {
    if (!currentDocId) return;
    
    try {
      await syncToCBS(currentDocId);
      toast.success('CBS sync initiated');
      
      // Refresh data
      const doc = await getDocument(currentDocId);
      setOcrResult(convertToOCRResult(doc));
    } catch (error: any) {
      toast.error(`CBS sync failed: ${error.message}`);
    }
  }, [currentDocId]);

  // Handle schedule demo
  const handleScheduleDemo = useCallback(() => {
    toast.info('Demo scheduling coming soon!');
    window.open('mailto:demo@primeocr.com', '_blank');
  }, []);

  // Handle email
  const handleEmail = useCallback(() => {
    window.open('mailto:contact@primeocr.com', '_blank');
  }, []);

  // Navigation handlers
  const goToBatch = useCallback(() => setAppState('batch'), []);
  const goToDatabase = useCallback(() => setAppState('database'), []);
  const goToUpload = useCallback(() => setAppState('upload'), []);

  // Render current section
  const renderSection = () => {
    switch (appState) {
      case 'upload':
        return (
          <UploadSection
            onFileSelect={handleFileSelect}
            onSampleClick={handleSampleClick}
            onBatchClick={goToBatch}
            onDatabaseClick={goToDatabase}
          />
        );
      
      case 'processing':
        return (
          <ProcessingSection
            filename={currentFile?.name || 'document.pdf'}
            docId={currentDocId}
          />
        );
      
      case 'review':
        if (!ocrResult) return null;
        return (
          <ReviewSection
            result={ocrResult}
            onConfirm={handleReviewConfirm}
            onFieldClick={handleFieldClick}
            activeFieldPath={activeFieldPath}
          />
        );
      
      case 'edit':
        if (!ocrResult) return null;
        return (
          <EditSection
            result={ocrResult}
            onSave={handleSaveEdit}
            onProceed={handleProceedFromEdit}
          />
        );
      
      case 'dashboard':
        if (!ocrResult) return null;
        return (
          <DashboardSection
            result={ocrResult}
            onProceed={handleProceedFromDashboard}
            onCBSSync={handleCBSSync}
          />
        );
      
      case 'export':
        if (!ocrResult) return null;
        return (
          <ExportSection
            result={ocrResult}
            onBack={handleBackFromExport}
            onComplete={() => setAppState('success')}
          />
        );
      
      case 'success':
        return (
          <SuccessSection
            onScheduleDemo={handleScheduleDemo}
            onEmail={handleEmail}
            onNewDocument={goToUpload}
          />
        );
      
      case 'batch':
        return (
          <BatchProcessingSection
            onBack={goToUpload}
          />
        );
      
      case 'database':
        return (
          <DatabaseView
            onBack={goToUpload}
          />
        );
      
      default:
        return (
          <UploadSection
            onFileSelect={handleFileSelect}
            onSampleClick={handleSampleClick}
            onBatchClick={goToBatch}
            onDatabaseClick={goToDatabase}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9]">
      <Toaster 
        position="top-right" 
        richColors 
        closeButton
        toastOptions={{
          style: {
            fontFamily: 'Inter, sans-serif',
          },
        }}
      />
      
      {/* Progress Indicator */}
      {appState !== 'upload' && appState !== 'success' && appState !== 'batch' && appState !== 'database' && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">P</span>
                </div>
                <span className="font-semibold text-gray-900">PrimeOCR</span>
              </div>
              
              <div className="flex items-center gap-2">
                {['upload', 'processing', 'review', 'edit', 'dashboard', 'export'].map((step, index) => {
                  const stepOrder = ['upload', 'processing', 'review', 'edit', 'dashboard', 'export'];
                  const currentIndex = stepOrder.indexOf(appState);
                  const stepIndex = stepOrder.indexOf(step);
                  const isActive = step === appState;
                  const isCompleted = stepIndex < currentIndex;
                  
                  if (step === 'upload') return null;
                  
                  return (
                    <React.Fragment key={step}>
                      <div 
                        className={`
                          w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium
                          transition-all duration-300
                          ${isActive ? 'bg-indigo-600 text-white' : ''}
                          ${isCompleted ? 'bg-emerald-500 text-white' : ''}
                          ${!isActive && !isCompleted ? 'bg-gray-200 text-gray-500' : ''}
                        `}
                      >
                        {isCompleted ? '✓' : index}
                      </div>
                      {index < 5 && (
                        <div 
                          className={`
                            w-8 h-0.5 transition-all duration-300
                            ${isCompleted ? 'bg-emerald-500' : 'bg-gray-200'}
                          `}
                        />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
              
              <div className="text-sm text-gray-500">
                {appState === 'processing' && 'Processing...'}
                {appState === 'review' && 'Review'}
                {appState === 'edit' && 'Edit'}
                {appState === 'dashboard' && 'Dashboard'}
                {appState === 'export' && 'Export'}
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Main Content */}
      <main className={appState !== 'upload' && appState !== 'success' && appState !== 'batch' && appState !== 'database' ? 'pt-16' : ''}>
        {renderSection()}
      </main>
    </div>
  );
}

export default App;
