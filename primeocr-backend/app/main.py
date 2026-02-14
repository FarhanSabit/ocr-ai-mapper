"""
PrimeOCR FastAPI Backend
Production-grade OCR API with database storage and audit logging
"""

from fastapi import FastAPI, File, UploadFile, Depends, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import shutil
import uuid
from datetime import datetime
import json

from app.database import init_db, get_db, Document, AuditLog, CBSPayload, log_audit
from app.ocr_engine import ocr_engine

# Initialize FastAPI app
app = FastAPI(
    title="PrimeOCR API",
    description="Bank-grade OCR & NER system for document processing",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],  # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database on startup
@app.on_event("startup")
async def startup_event():
    init_db()
    os.makedirs("uploads", exist_ok=True)
    os.makedirs("results", exist_ok=True)

# ============== DOCUMENT UPLOAD & OCR ==============

@app.post("/api/documents/upload")
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Upload a document and start OCR processing"""
    try:
        # Validate file
        allowed_types = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'image/tiff']
        if file.content_type not in allowed_types:
            raise HTTPException(400, f"File type {file.content_type} not supported. Use: {allowed_types}")
        
        # Generate unique ID
        doc_id = str(uuid.uuid4())
        
        # Save file
        file_ext = os.path.splitext(file.filename)[1].lower()
        if not file_ext:
            file_ext = '.png' if 'image' in file.content_type else '.pdf'
        
        file_path = f"uploads/{doc_id}{file_ext}"
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Create document record
        document = Document(
            id=doc_id,
            filename=f"{doc_id}{file_ext}",
            original_filename=file.filename,
            file_path=file_path,
            file_size=os.path.getsize(file_path),
            mime_type=file.content_type,
            extraction_status="pending"
        )
        db.add(document)
        db.commit()
        
        # Log upload
        log_audit(db, doc_id, "upload", details={"filename": file.filename, "size": document.file_size})
        
        # Start OCR processing in background
        background_tasks.add_task(process_document_ocr, doc_id, file_path, db)
        
        return {
            "document_id": doc_id,
            "status": "processing",
            "message": "Document uploaded and OCR processing started"
        }
    except Exception as e:
        print(f"Error in upload_document: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

async def process_document_ocr(doc_id: str, file_path: str, db: Session):
    """Background task for OCR processing"""
    
    # Get fresh database session
    db = next(get_db())
    
    try:
        # Update status
        document = db.query(Document).filter(Document.id == doc_id).first()
        if not document:
            return
        
        document.extraction_status = "processing"
        db.commit()
        
        # Log OCR start
        log_audit(db, doc_id, "ocr_start")
        
        # Convert PDF to image if needed
        actual_file_path = file_path
        if file_path.lower().endswith('.pdf'):
            # For demo, we'll process the first page
            # In production, use pdf2image
            actual_file_path = convert_pdf_first_page(file_path)
        
        # Perform OCR
        ocr_result = ocr_engine.process_document(actual_file_path)
        
        # Convert to form data
        form_data = ocr_engine.entities_to_form_data(ocr_result.entities, ocr_result.document_type)
        
        # Update document with results
        document.extraction_status = "completed"
        document.document_type = ocr_result.document_type
        document.confidence_score = ocr_result.confidence_score
        document.raw_ocr_text = ocr_result.raw_text
        document.extracted_data = {
            "entities": [
                {
                    "type": e.entity_type,
                    "value": e.value,
                    "confidence": e.confidence,
                    "context": e.context
                }
                for e in ocr_result.entities
            ],
            "form_data": form_data
        }
        document.processing_time_ms = ocr_result.processing_time_ms
        document.processed_at = datetime.utcnow()
        document.pages_processed = ocr_result.pages
        db.commit()
        
        # Log OCR completion
        log_audit(db, doc_id, "ocr_complete", details={
            "document_type": ocr_result.document_type,
            "confidence": ocr_result.confidence_score,
            "entities_found": len(ocr_result.entities)
        })
        
        # Save result JSON
        result_path = f"results/{doc_id}.json"
        with open(result_path, 'w') as f:
            json.dump({
                "document_id": doc_id,
                "document_type": ocr_result.document_type,
                "confidence_score": ocr_result.confidence_score,
                "extracted_data": document.extracted_data,
                "raw_text": ocr_result.raw_text,
                "processing_metadata": {
                    "ocr_engine": "tesseract",
                    "processed_at": document.processed_at.isoformat(),
                    "pages_processed": ocr_result.pages,
                    "processing_time_ms": ocr_result.processing_time_ms
                }
            }, f, indent=2)
        
    except Exception as e:
        print(f"OCR Processing Error: {e}")
        document = db.query(Document).filter(Document.id == doc_id).first()
        if document:
            document.extraction_status = "failed"
            db.commit()
            log_audit(db, doc_id, "ocr_failed", details={"error": str(e)})

def convert_pdf_first_page(pdf_path: str) -> str:
    """Convert PDF first page to image (simplified for demo)"""
    try:
        from pdf2image import convert_from_path
        images = convert_from_path(pdf_path, first_page=1, last_page=1)
        if images:
            output_path = pdf_path.replace('.pdf', '_page1.png')
            images[0].save(output_path, 'PNG')
            return output_path
    except Exception as e:
        print(f"PDF conversion error: {e}")
    
    # Fallback: return original and let OCR handle it
    return pdf_path

# ============== DOCUMENT RETRIEVAL ==============

@app.get("/api/documents")
async def list_documents(
    status: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    db: Session = Depends(get_db)
):
    """List all documents with optional filtering"""
    query = db.query(Document)
    
    if status:
        query = query.filter(Document.extraction_status == status)
    
    total = query.count()
    documents = query.order_by(Document.uploaded_at.desc()).offset(offset).limit(limit).all()
    
    return {
        "total": total,
        "offset": offset,
        "limit": limit,
        "documents": [
            {
                "id": d.id,
                "filename": d.original_filename,
                "status": d.extraction_status,
                "document_type": d.document_type,
                "confidence_score": d.confidence_score,
                "uploaded_at": d.uploaded_at.isoformat(),
                "processed_at": d.processed_at.isoformat() if d.processed_at else None,
                "approved": d.approved
            }
            for d in documents
        ]
    }

@app.get("/api/documents/{doc_id}")
async def get_document(doc_id: str, db: Session = Depends(get_db)):
    """Get document details with OCR results"""
    document = db.query(Document).filter(Document.id == doc_id).first()
    
    if not document:
        raise HTTPException(404, "Document not found")
    
    return {
        "id": document.id,
        "filename": document.original_filename,
        "status": document.extraction_status,
        "document_type": document.document_type,
        "confidence_score": document.confidence_score,
        "extracted_data": document.extracted_data,
        "raw_text": document.raw_ocr_text,
        "uploaded_at": document.uploaded_at.isoformat(),
        "processed_at": document.processed_at.isoformat() if document.processed_at else None,
        "approved": document.approved,
        "approved_by": document.approved_by,
        "approved_at": document.approved_at.isoformat() if document.approved_at else None,
        "cbs_sync_status": document.cbs_sync_status
    }

@app.get("/api/documents/{doc_id}/result")
async def get_document_result(doc_id: str, db: Session = Depends(get_db)):
    """Get document OCR result JSON file"""
    result_path = f"results/{doc_id}.json"
    
    if not os.path.exists(result_path):
        raise HTTPException(404, "Result not found")
    
    return FileResponse(result_path, media_type="application/json")

# ============== EDIT & APPROVAL ==============

@app.put("/api/documents/{doc_id}/edit")
async def edit_document(
    doc_id: str,
    field_updates: dict,
    user_id: str = "demo_user",
    db: Session = Depends(get_db)
):
    """Edit extracted document fields"""
    document = db.query(Document).filter(Document.id == doc_id).first()
    
    if not document:
        raise HTTPException(404, "Document not found")
    
    if document.extraction_status != "completed":
        raise HTTPException(400, "Document not yet processed")
    
    # Apply edits
    extracted_data = document.extracted_data or {}
    form_data = extracted_data.get("form_data", {})
    
    for field_name, new_value in field_updates.items():
        old_value = ""
        if field_name in form_data:
            old_value = form_data[field_name].get("value", "")
            form_data[field_name]["value"] = new_value
            form_data[field_name]["edited"] = True
            form_data[field_name]["original_value"] = old_value
        
        # Log each field change
        log_audit(db, doc_id, "edit", 
                  field_name=field_name,
                  original_value=old_value,
                  new_value=new_value,
                  user_id=user_id)
    
    extracted_data["form_data"] = form_data
    document.extracted_data = extracted_data
    document.reviewed_by = user_id
    document.reviewed_at = datetime.utcnow()
    db.commit()
    
    # Update result JSON
    result_path = f"results/{doc_id}.json"
    if os.path.exists(result_path):
        with open(result_path, 'r') as f:
            result = json.load(f)
        result["extracted_data"] = extracted_data
        with open(result_path, 'w') as f:
            json.dump(result, f, indent=2)
    
    return {"message": "Document updated successfully", "document_id": doc_id}

@app.post("/api/documents/{doc_id}/approve")
async def approve_document(
    doc_id: str,
    user_id: str = "demo_user",
    db: Session = Depends(get_db)
):
    """Approve document for CBS integration"""
    document = db.query(Document).filter(Document.id == doc_id).first()
    
    if not document:
        raise HTTPException(404, "Document not found")
    
    if document.extraction_status != "completed":
        raise HTTPException(400, "Document not yet processed")
    
    document.approved = True
    document.approved_by = user_id
    document.approved_at = datetime.utcnow()
    db.commit()
    
    log_audit(db, doc_id, "approve", user_id=user_id)
    
    return {"message": "Document approved", "document_id": doc_id}

# ============== CBS INTEGRATION ==============

@app.post("/api/documents/{doc_id}/cbs/sync")
async def sync_to_cbs(doc_id: str, db: Session = Depends(get_db)):
    """Sync document to Core Banking System"""
    document = db.query(Document).filter(Document.id == doc_id).first()
    
    if not document:
        raise HTTPException(404, "Document not found")
    
    if not document.approved:
        raise HTTPException(400, "Document must be approved before CBS sync")
    
    # Generate CBS payload
    extracted_data = document.extracted_data or {}
    form_data = extracted_data.get("form_data", {})
    
    # Create customer payload
    customer_payload = {
        "CUSTOMER_NAME": form_data.get("customerName", {}).get("value", ""),
        "DOB": form_data.get("dateOfBirth", {}).get("value", ""),
        "NATIONAL_ID": form_data.get("nationalId", {}).get("value", ""),
        "PHONE": form_data.get("phoneNumber", {}).get("value", ""),
        "EMAIL": form_data.get("email", {}).get("value", ""),
        "ADDRESS": form_data.get("address", {}).get("value", ""),
    }
    
    # Store payload
    cbs_payload = CBSPayload(
        document_id=doc_id,
        payload_type="customer",
        payload=customer_payload,
        status="pending"
    )
    db.add(cbs_payload)
    
    document.cbs_sync_status = "pending"
    db.commit()
    
    log_audit(db, doc_id, "cbs_sync_initiated", details={"payload_type": "customer"})
    
    return {
        "message": "CBS sync initiated",
        "document_id": doc_id,
        "payload": customer_payload
    }

@app.get("/api/cbs/payloads")
async def list_cbs_payloads(
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """List CBS integration payloads"""
    query = db.query(CBSPayload)
    
    if status:
        query = query.filter(CBSPayload.status == status)
    
    payloads = query.order_by(CBSPayload.sent_at.desc()).all()
    
    return {
        "payloads": [
            {
                "id": p.id,
                "document_id": p.document_id,
                "type": p.payload_type,
                "status": p.status,
                "sent_at": p.sent_at.isoformat() if p.sent_at else None,
                "retry_count": p.retry_count
            }
            for p in payloads
        ]
    }

# ============== AUDIT LOGS ==============

@app.get("/api/audit/logs")
async def get_audit_logs(
    document_id: Optional[str] = None,
    action: Optional[str] = None,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get audit logs with filtering"""
    query = db.query(AuditLog)
    
    if document_id:
        query = query.filter(AuditLog.document_id == document_id)
    if action:
        query = query.filter(AuditLog.action == action)
    
    logs = query.order_by(AuditLog.timestamp.desc()).limit(limit).all()
    
    return {
        "logs": [
            {
                "id": log.id,
                "document_id": log.document_id,
                "action": log.action,
                "field_name": log.field_name,
                "original_value": log.original_value,
                "new_value": log.new_value,
                "user_id": log.user_id,
                "timestamp": log.timestamp.isoformat(),
                "details": log.details
            }
            for log in logs
        ]
    }

# ============== HEALTH & STATS ==============

@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "PrimeOCR API", "version": "1.0.0"}

@app.get("/api/stats")
async def get_stats(db: Session = Depends(get_db)):
    """Get system statistics"""
    total_docs = db.query(Document).count()
    pending = db.query(Document).filter(Document.extraction_status == "pending").count()
    processing = db.query(Document).filter(Document.extraction_status == "processing").count()
    completed = db.query(Document).filter(Document.extraction_status == "completed").count()
    failed = db.query(Document).filter(Document.extraction_status == "failed").count()
    approved = db.query(Document).filter(Document.approved == True).count()
    
    # Average confidence
    avg_confidence = db.query(Document).filter(Document.confidence_score > 0).all()
    avg_conf = sum(d.confidence_score for d in avg_confidence) / len(avg_confidence) if avg_confidence else 0
    
    return {
        "documents": {
            "total": total_docs,
            "pending": pending,
            "processing": processing,
            "completed": completed,
            "failed": failed,
            "approved": approved
        },
        "average_confidence": round(avg_conf, 2),
        "cbs_syncs": db.query(CBSPayload).count()
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)