"""
PrimeOCR Engine
Real OCR processing using Tesseract with NER extraction
"""

import pytesseract
from PIL import Image, ImageEnhance, ImageFilter
import cv2
import numpy as np
import re
from typing import Dict, List, Tuple, Any, Optional
from dataclasses import dataclass
from datetime import datetime
import json

@dataclass
class ExtractedEntity:
    """Named Entity extracted from document"""
    entity_type: str
    value: str
    confidence: float
    bbox: Optional[Tuple[int, int, int, int]] = None
    context: str = ""

@dataclass
class OCRResult:
    """Complete OCR result with entities"""
    raw_text: str
    entities: List[ExtractedEntity]
    document_type: str
    confidence_score: float
    processing_time_ms: int
    pages: int = 1

class PrimeOCREngine:
    """Production-grade OCR engine with NER"""
    
    # Entity patterns for NER
    PATTERNS = {
        'PERSON_NAME': [
            r'(?:Name|Customer|Applicant|Holder)[\s:]*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)',
            r'(?:Mr\.?|Mrs\.?|Ms\.?|Md\.?)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)',
        ],
        'DATE': [
            r'\b(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})\b',
            r'\b(\d{4}[/-]\d{1,2}[/-]\d{1,2})\b',
            r'(?:Date|DOB|Date of Birth)[\s:]*(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})',
        ],
        'NATIONAL_ID': [
            r'(?:NID|National ID|ID No)[\s:]*(\d{10,17})',
            r'\b(\d{13,17})\b',  # Bangladesh NID is 13-17 digits
        ],
        'PHONE': [
            r'(?:Mobile|Phone|Contact|Tel)[\s:]*(\+?\d{10,14})',
            r'\b(01\d{9})\b',  # Bangladesh mobile format
        ],
        'EMAIL': [
            r'\b([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b',
        ],
        'ACCOUNT_NUMBER': [
            r'(?:Account|A/C|A/C No)[\s:]*(\d{10,16})',
            r'\b(\d{13})\b',  # Common bank account length
        ],
        'AMOUNT': [
            r'(?:Amount|Deposit|Balance)[\s:]*([\d,]+(?:\.\d{2})?)',
            r'(?:Taka|TK|BDT)[\s:]*([\d,]+(?:\.\d{2})?)',
            r'\b(\d{1,3}(?:,\d{3})+(?:\.\d{2})?)\b',
        ],
        'ADDRESS': [
            r'(?:Address|Road|Village|Thana|District)[\s:]*([^\n]+)',
        ],
        'ORG_NAME': [
            r'(?:Organization|Company|Bank|Branch)[\s:]*([A-Z][a-zA-Z\s]+)',
        ],
    }
    
    # Document type detection patterns
    DOC_PATTERNS = {
        'Account Opening Form': [
            r'account\s+opening',
            r'personal\s+account',
            r'customer\s+information',
            r'title\s+of\s+account',
        ],
        'Cheque Book Request Form': [
            r'cheque\s+book',
            r'cheque\s+requisition',
            r'issue\s+cheque',
        ],
        'Debit Card Request Form': [
            r'debit\s+card',
            r'master\s+card',
            r'visa\s+card',
            r'card\s+request',
        ],
        'Signature Authority Form': [
            r'signature',
            r'transaction\s+authority',
            r'authorized\s+signatory',
        ],
    }
    
    def __init__(self):
        self.tesseract_config = r'--oem 3 --psm 6 -l eng+ben'
    
    def preprocess_image(self, image_path: str) -> np.ndarray:
        """Preprocess image for better OCR"""
        # Read image
        img = cv2.imread(image_path)
        if img is None:
            raise ValueError(f"Could not load image: {image_path}")
        
        # Convert to grayscale
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        
        # Denoise
        denoised = cv2.fastNlMeansDenoising(gray, None, 10, 7, 21)
        
        # Adaptive thresholding
        binary = cv2.adaptiveThreshold(
            denoised, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, 
            cv2.THRESH_BINARY, 11, 2
        )
        
        # Deskew if needed (simplified)
        return binary
    
    def perform_ocr(self, image_path: str) -> Tuple[str, float]:
        """Perform OCR on image"""
        try:
            # Preprocess
            processed = self.preprocess_image(image_path)
            
            # Convert to PIL Image for pytesseract
            pil_img = Image.fromarray(processed)
            
            # Perform OCR with confidence data
            data = pytesseract.image_to_data(
                pil_img, 
                config=self.tesseract_config,
                output_type=pytesseract.Output.DICT
            )
            
            # Extract text and calculate confidence
            text_parts = []
            confidences = []
            
            for i, text in enumerate(data['text']):
                if text.strip():
                    text_parts.append(text)
                    confidences.append(int(data['conf'][i]))
            
            full_text = ' '.join(text_parts)
            avg_confidence = np.mean(confidences) / 100.0 if confidences else 0.5
            
            return full_text, avg_confidence
            
        except Exception as e:
            print(f"OCR Error: {e}")
            # Fallback: try without preprocessing
            try:
                text = pytesseract.image_to_string(
                    Image.open(image_path),
                    config=self.tesseract_config
                )
                return text, 0.6
            except Exception as e2:
                print(f"Fallback OCR Error: {e2}")
                return "", 0.0
    
    def detect_document_type(self, text: str) -> str:
        """Detect document type from text content"""
        text_lower = text.lower()
        scores = {}
        
        for doc_type, patterns in self.DOC_PATTERNS.items():
            score = 0
            for pattern in patterns:
                matches = len(re.findall(pattern, text_lower, re.IGNORECASE))
                score += matches
            scores[doc_type] = score
        
        if scores:
            best_match = max(scores, key=scores.get)
            if scores[best_match] > 0:
                return best_match
        
        return "Unknown Document"
    
    def extract_entities(self, text: str) -> List[ExtractedEntity]:
        """Extract named entities using regex patterns"""
        entities = []
        
        for entity_type, patterns in self.PATTERNS.items():
            for pattern in patterns:
                matches = re.finditer(pattern, text, re.IGNORECASE)
                for match in matches:
                    value = match.group(1) if match.groups() else match.group(0)
                    value = value.strip()
                    
                    # Calculate confidence based on pattern match quality
                    confidence = 0.85
                    if len(value) < 3:
                        confidence = 0.5
                    elif len(value) > 50:
                        confidence = 0.7
                    
                    # Get context (surrounding text)
                    start = max(0, match.start() - 30)
                    end = min(len(text), match.end() + 30)
                    context = text[start:end]
                    
                    entity = ExtractedEntity(
                        entity_type=entity_type,
                        value=value,
                        confidence=confidence,
                        context=context
                    )
                    entities.append(entity)
        
        # Remove duplicates (same type and value)
        seen = set()
        unique_entities = []
        for e in entities:
            key = (e.entity_type, e.value.lower())
            if key not in seen:
                seen.add(key)
                unique_entities.append(e)
        
        return unique_entities
    
    def process_document(self, image_path: str) -> OCRResult:
        """Process a document through full OCR + NER pipeline"""
        start_time = datetime.now()
        
        # Step 1: OCR
        raw_text, ocr_confidence = self.perform_ocr(image_path)
        
        # Step 2: Detect document type
        document_type = self.detect_document_type(raw_text)
        
        # Step 3: Extract entities
        entities = self.extract_entities(raw_text)
        
        # Step 4: Calculate overall confidence
        if entities:
            entity_conf = np.mean([e.confidence for e in entities])
            overall_confidence = (ocr_confidence + entity_conf) / 2
        else:
            overall_confidence = ocr_confidence * 0.5
        
        processing_time = (datetime.now() - start_time).total_seconds() * 1000
        
        return OCRResult(
            raw_text=raw_text,
            entities=entities,
            document_type=document_type,
            confidence_score=round(overall_confidence, 2),
            processing_time_ms=int(processing_time),
            pages=1
        )
    
    def entities_to_form_data(self, entities: List[ExtractedEntity], document_type: str) -> Dict[str, Any]:
        """Convert entities to structured form data"""
        form_data = {
            "customerName": {"value": "", "confidence": {"level": "low", "score": 0}},
            "dateOfBirth": {"value": "", "confidence": {"level": "low", "score": 0}},
            "nationalId": {"value": "", "confidence": {"level": "low", "score": 0}},
            "phoneNumber": {"value": "", "confidence": {"level": "low", "score": 0}},
            "email": {"value": "", "confidence": {"level": "low", "score": 0}},
            "address": {"value": "", "confidence": {"level": "low", "score": 0}},
            "accountNumber": {"value": "", "confidence": {"level": "low", "score": 0}},
            "amount": {"value": "", "confidence": {"level": "low", "score": 0}},
            "organization": {"value": "", "confidence": {"level": "low", "score": 0}},
        }
        
        # Map entities to form fields
        for entity in entities:
            if entity.entity_type == "PERSON_NAME" and not form_data["customerName"]["value"]:
                form_data["customerName"] = {
                    "value": entity.value,
                    "confidence": {"level": "high" if entity.confidence > 0.85 else "medium", "score": entity.confidence}
                }
            elif entity.entity_type == "DATE" and not form_data["dateOfBirth"]["value"]:
                form_data["dateOfBirth"] = {
                    "value": entity.value,
                    "confidence": {"level": "high" if entity.confidence > 0.85 else "medium", "score": entity.confidence}
                }
            elif entity.entity_type == "NATIONAL_ID" and not form_data["nationalId"]["value"]:
                form_data["nationalId"] = {
                    "value": entity.value,
                    "confidence": {"level": "high" if entity.confidence > 0.85 else "medium", "score": entity.confidence}
                }
            elif entity.entity_type == "PHONE" and not form_data["phoneNumber"]["value"]:
                form_data["phoneNumber"] = {
                    "value": entity.value,
                    "confidence": {"level": "high" if entity.confidence > 0.85 else "medium", "score": entity.confidence}
                }
            elif entity.entity_type == "EMAIL" and not form_data["email"]["value"]:
                form_data["email"] = {
                    "value": entity.value,
                    "confidence": {"level": "high" if entity.confidence > 0.85 else "medium", "score": entity.confidence}
                }
            elif entity.entity_type == "ADDRESS" and not form_data["address"]["value"]:
                form_data["address"] = {
                    "value": entity.value,
                    "confidence": {"level": "medium" if entity.confidence > 0.7 else "low", "score": entity.confidence}
                }
            elif entity.entity_type == "ACCOUNT_NUMBER" and not form_data["accountNumber"]["value"]:
                form_data["accountNumber"] = {
                    "value": entity.value,
                    "confidence": {"level": "high" if entity.confidence > 0.85 else "medium", "score": entity.confidence}
                }
            elif entity.entity_type == "AMOUNT" and not form_data["amount"]["value"]:
                form_data["amount"] = {
                    "value": entity.value,
                    "confidence": {"level": "high" if entity.confidence > 0.85 else "medium", "score": entity.confidence}
                }
            elif entity.entity_type == "ORG_NAME" and not form_data["organization"]["value"]:
                form_data["organization"] = {
                    "value": entity.value,
                    "confidence": {"level": "medium" if entity.confidence > 0.7 else "low", "score": entity.confidence}
                }
        
        return form_data

# Global OCR engine instance
ocr_engine = PrimeOCREngine()
