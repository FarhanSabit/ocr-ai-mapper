import React, { useState, useCallback } from 'react';
import { ArrowLeft, Upload, FileText, Check, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { uploadDocument, pollDocumentStatus } from '@/lib/api';

interface BatchJob {
  id: string;
  file: File;
  status: 'pending' | 'uploading' | 'processing' | 'completed' | 'failed';
  progress: number;
  result?: any;
}

interface BatchProcessingSectionProps {
  onBack: () => void;
}

export const BatchProcessingSection: React.FC<BatchProcessingSectionProps> = ({ onBack }) => {
  const [jobs, setJobs] = useState<BatchJob[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Create jobs for each file
    const newJobs: BatchJob[] = Array.from(files).map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      status: 'pending',
      progress: 0,
    }));

    setJobs(prev => [...prev, ...newJobs]);
  }, []);

  const processBatch = useCallback(async () => {
    const pendingJobs = jobs.filter(j => j.status === 'pending');
    if (pendingJobs.length === 0) {
      toast.info('No pending documents to process');
      return;
    }

    setIsProcessing(true);

    // Process each job sequentially
    for (const job of pendingJobs) {
      // Update status to uploading
      setJobs(prev => prev.map(j => 
        j.id === job.id ? { ...j, status: 'uploading', progress: 10 } : j
      ));

      try {
        // Upload
        const uploadResult = await uploadDocument(job.file);
        
        setJobs(prev => prev.map(j => 
          j.id === job.id ? { ...j, status: 'processing', progress: 30 } : j
        ));

        // Poll for completion
        await new Promise<void>((resolve, reject) => {
          pollDocumentStatus(
            uploadResult.document_id,
            () => {
              setJobs(prev => prev.map(j => 
                j.id === job.id ? { ...j, progress: 30 + Math.floor(Math.random() * 50) } : j
              ));
            },
            (doc) => {
              setJobs(prev => prev.map(j => 
                j.id === job.id ? { ...j, status: 'completed', progress: 100, result: doc } : j
              ));
              resolve();
            },
            (error) => {
              setJobs(prev => prev.map(j => 
                j.id === job.id ? { ...j, status: 'failed', progress: 0 } : j
              ));
              reject(error);
            },
            2000,
            30
          );
        });

      } catch (error: any) {
        setJobs(prev => prev.map(j => 
          j.id === job.id ? { ...j, status: 'failed', progress: 0 } : j
        ));
        toast.error(`Failed to process ${job.file.name}: ${error.message}`);
      }
    }

    setIsProcessing(false);
    toast.success('Batch processing complete!');
  }, [jobs]);

  const clearCompleted = useCallback(() => {
    setJobs(prev => prev.filter(j => j.status !== 'completed'));
  }, []);

  const completedCount = jobs.filter(j => j.status === 'completed').length;
  const failedCount = jobs.filter(j => j.status === 'failed').length;
  const pendingCount = jobs.filter(j => j.status === 'pending').length;

  return (
    <div className="min-h-screen bg-[#F6F7F9] py-8">
      <div className="max-w-5xl mx-auto px-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Batch Processing</h1>
              <p className="text-gray-500">Upload and process multiple documents at once</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {completedCount > 0 && (
              <button
                onClick={clearCompleted}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
              >
                Clear Completed
              </button>
            )}
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              <Upload className="w-4 h-4" />
              Add Files
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
        </div>

        {/* Stats */}
        {jobs.length > 0 && (
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-xl p-4 border border-gray-200">
              <div className="text-2xl font-bold text-gray-900">{jobs.length}</div>
              <div className="text-sm text-gray-500">Total</div>
            </div>
            <div className="bg-white rounded-xl p-4 border border-gray-200">
              <div className="text-2xl font-bold text-amber-600">{pendingCount}</div>
              <div className="text-sm text-gray-500">Pending</div>
            </div>
            <div className="bg-white rounded-xl p-4 border border-gray-200">
              <div className="text-2xl font-bold text-emerald-600">{completedCount}</div>
              <div className="text-sm text-gray-500">Completed</div>
            </div>
            <div className="bg-white rounded-xl p-4 border border-gray-200">
              <div className="text-2xl font-bold text-rose-600">{failedCount}</div>
              <div className="text-sm text-gray-500">Failed</div>
            </div>
          </div>
        )}

        {/* Process Button */}
        {pendingCount > 0 && !isProcessing && (
          <div className="mb-6">
            <button
              onClick={processBatch}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors"
            >
              Process {pendingCount} Document{pendingCount > 1 ? 's' : ''}
            </button>
          </div>
        )}

        {/* Jobs List */}
        <div className="space-y-3">
          {jobs.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No documents yet</h3>
              <p className="text-gray-500 mb-4">Add files to start batch processing</p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
              >
                <Upload className="w-4 h-4" />
                Select Files
              </button>
            </div>
          ) : (
            jobs.map(job => (
              <div
                key={job.id}
                className={cn(
                  'bg-white rounded-xl border p-4 transition-all',
                  job.status === 'completed' ? 'border-emerald-200 bg-emerald-50/30' :
                  job.status === 'failed' ? 'border-rose-200 bg-rose-50/30' :
                  'border-gray-200'
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    'w-10 h-10 rounded-lg flex items-center justify-center',
                    job.status === 'completed' ? 'bg-emerald-100 text-emerald-600' :
                    job.status === 'failed' ? 'bg-rose-100 text-rose-600' :
                    job.status === 'processing' ? 'bg-indigo-100 text-indigo-600' :
                    'bg-gray-100 text-gray-500'
                  )}>
                    {job.status === 'completed' ? <Check className="w-5 h-5" /> :
                     job.status === 'failed' ? <AlertCircle className="w-5 h-5" /> :
                     job.status === 'processing' ? <Loader2 className="w-5 h-5 animate-spin" /> :
                     <FileText className="w-5 h-5" />}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{job.file.name}</p>
                    <p className="text-sm text-gray-500">
                      {(job.file.size / 1024).toFixed(1)} KB • {job.status}
                    </p>
                  </div>
                  
                  {job.status !== 'pending' && job.status !== 'uploading' && (
                    <div className="w-32">
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={cn(
                            'h-full transition-all duration-300',
                            job.status === 'completed' ? 'bg-emerald-500' :
                            job.status === 'failed' ? 'bg-rose-500' :
                            'bg-indigo-500'
                          )}
                          style={{ width: `${job.progress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default BatchProcessingSection;
