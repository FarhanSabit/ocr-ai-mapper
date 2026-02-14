"""
PrimeOCR Database Layer
SQLite database for document storage, audit logs, and CBS integration
"""

from sqlalchemy import create_engine, Column, String, Integer, Float, DateTime, Text, JSON, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import json
import uuid
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

Base = declarative_base()
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

class Document(Base):
    """Document storage with OCR results"""
    __tablename__ = "documents"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    filename = Column(String, nullable=False)
    original_filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    file_size = Column(Integer)
    mime_type = Column(String)
    
    # OCR Results
    document_type = Column(String)  # detected or user-selected
    extraction_status = Column(String, default="pending")  # pending, processing, completed, failed
    confidence_score = Column(Float, default=0.0)
    extracted_data = Column(JSON)
    raw_ocr_text = Column(Text)
    
    # Processing metadata
    ocr_engine = Column(String, default="tesseract")
    pages_processed = Column(Integer, default=1)
    processing_time_ms = Column(Integer)
    processed_at = Column(DateTime, nullable=True)
    
    # User & Audit
    uploaded_by = Column(String, default="demo_user")
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    reviewed_by = Column(String, nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    approved = Column(Boolean, default=False)
    approved_by = Column(String, nullable=True)
    approved_at = Column(DateTime, nullable=True)
    
    # CBS Integration
    cbs_customer_id = Column(String, nullable=True)
    cbs_account_id = Column(String, nullable=True)
    cbs_sync_status = Column(String, default="pending")  # pending, synced, failed
    cbs_synced_at = Column(DateTime, nullable=True)

class AuditLog(Base):
    """Complete audit trail for all actions"""
    __tablename__ = "audit_logs"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    document_id = Column(String, nullable=False, index=True)
    action = Column(String, nullable=False)  # upload, ocr_start, ocr_complete, edit, approve, cbs_push
    
    # Action details
    field_name = Column(String, nullable=True)
    original_value = Column(String, nullable=True)
    new_value = Column(String, nullable=True)
    
    # Metadata
    user_id = Column(String, default="demo_user")
    timestamp = Column(DateTime, default=datetime.utcnow)
    ip_address = Column(String, nullable=True)
    user_agent = Column(String, nullable=True)
    
    # Additional context
    details = Column(JSON, nullable=True)

class CBSPayload(Base):
    """CBS integration payloads"""
    __tablename__ = "cbs_payloads"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    document_id = Column(String, nullable=False, index=True)
    payload_type = Column(String, nullable=False)  # customer, account, service
    
    # Payload data
    payload = Column(JSON, nullable=False)
    
    # Status tracking
    status = Column(String, default="pending")  # pending, sent, acknowledged, failed
    response = Column(JSON, nullable=True)
    sent_at = Column(DateTime, nullable=True)
    response_at = Column(DateTime, nullable=True)
    retry_count = Column(Integer, default=0)

def init_db():
    """Initialize database tables"""
    Base.metadata.create_all(bind=engine)

def get_db():
    """Get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def log_audit(db, document_id: str, action: str, **kwargs):
    """Create audit log entry"""
    audit = AuditLog(
        document_id=document_id,
        action=action,
        **kwargs
    )
    db.add(audit)
    db.commit()
    return audit