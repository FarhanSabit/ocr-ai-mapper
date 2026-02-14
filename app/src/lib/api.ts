/**
 * PrimeOCR API Client
 * Connects to FastAPI backend for real OCR processing
 */

// API Client for PrimeOCR Backend

const API_BASE_URL = 'http://localhost:8000/api';

// ============== DOCUMENT API ==============

export async function uploadDocument(file: File): Promise<{ document_id: string; status: string }> {
  console.log('Preparing to upload document...');
  const formData = new FormData();
  formData.append('file', file);
  console.log('FormData created:', formData.get('file'));

  try {
    console.log(`Sending request to: ${API_BASE_URL}/documents/upload`);
    const response = await fetch(`${API_BASE_URL}/documents/upload`, {
      method: 'POST',
      body: formData,
    });
    console.log('Received response:', response);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Upload failed with status:', response.status, 'and message:', errorText);
      throw new Error(`Upload failed: ${errorText}`);
    }

    const responseData = await response.json();
    console.log('Upload successful:', responseData);
    return responseData;
  } catch (error) {
    console.error('An error occurred during the fetch operation:', error);
    throw error;
  }
}

export async function getDocument(docId: string): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/documents/${docId}`);
  
  if (!response.ok) {
    throw new Error('Document not found');
  }
  
  return response.json();
}

export async function listDocuments(status?: string): Promise<any> {
  const url = new URL(`${API_BASE_URL}/documents`);
  if (status) url.searchParams.append('status', status);
  
  const response = await fetch(url.toString());
  
  if (!response.ok) {
    throw new Error('Failed to list documents');
  }
  
  return response.json();
}

export async function getDocumentResult(docId: string): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/documents/${docId}/result`);
  
  if (!response.ok) {
    throw new Error('Result not found');
  }
  
  return response.json();
}

// ============== EDIT API ==============

export async function editDocument(
  docId: string, 
  fieldUpdates: Record<string, string>,
  userId: string = 'demo_user'
): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/documents/${docId}/edit?user_id=${userId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(fieldUpdates),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Edit failed');
  }

  return response.json();
}

export async function approveDocument(docId: string, userId: string = 'demo_user'): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/documents/${docId}/approve?user_id=${userId}`, {
    method: 'POST',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Approval failed');
  }

  return response.json();
}

// ============== CBS INTEGRATION API ==============

export async function syncToCBS(docId: string): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/documents/${docId}/cbs/sync`, {
    method: 'POST',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'CBS sync failed');
  }

  return response.json();
}

export async function listCBSPayloads(status?: string): Promise<any> {
  const url = new URL(`${API_BASE_URL}/cbs/payloads`);
  if (status) url.searchParams.append('status', status);
  
  const response = await fetch(url.toString());
  
  if (!response.ok) {
    throw new Error('Failed to list CBS payloads');
  }
  
  return response.json();
}

// ============== AUDIT API ==============

export async function getAuditLogs(documentId?: string, action?: string): Promise<any> {
  const url = new URL(`${API_BASE_URL}/audit/logs`);
  if (documentId) url.searchParams.append('document_id', documentId);
  if (action) url.searchParams.append('action', action);
  
  const response = await fetch(url.toString());
  
  if (!response.ok) {
    throw new Error('Failed to get audit logs');
  }
  
  return response.json();
}

// ============== STATS API ==============

export async function getStats(): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/stats`);
  
  if (!response.ok) {
    throw new Error('Failed to get stats');
  }
  
  return response.json();
}

export async function healthCheck(): Promise<any> {
  const response = await fetch(`${API_BASE_URL.replace('/api', '')}/health`);
  
  if (!response.ok) {
    throw new Error('Health check failed');
  }
  
  return response.json();
}

// ============== POLLING UTILITIES ==============

export async function pollDocumentStatus(
  docId: string, 
  onUpdate: (doc: any) => void,
  onComplete: (doc: any) => void,
  onError: (error: Error) => void,
  interval: number = 2000,
  maxAttempts: number = 60
): Promise<void> {
  let attempts = 0;
  
  const poll = async () => {
    try {
      attempts++;
      const doc = await getDocument(docId);
      
      onUpdate(doc);
      
      if (doc.status === 'completed' || doc.status === 'failed') {
        onComplete(doc);
        return;
      }
      
      if (attempts >= maxAttempts) {
        onError(new Error('Polling timeout'));
        return;
      }
      
      setTimeout(poll, interval);
    } catch (error) {
      onError(error as Error);
    }
  };
  
  poll();
}