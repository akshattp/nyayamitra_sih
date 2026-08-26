"""Fast text parser for chunking raw judgments."""
from __future__ import annotations
import re
from app.legal_sources.aws.models import LegalParagraph

def parse_paragraphs(raw_text: str) -> list[LegalParagraph]:
    if not raw_text:
        return []
    
    # Very basic chunking logic for judgments
    paragraphs = []
    lines = raw_text.split('\n')
    current_para = []
    p_num = 1
    
    for line in lines:
        line = line.strip()
        if not line:
            if current_para:
                text = " ".join(current_para)
                if len(text) > 40:
                    paragraphs.append(LegalParagraph(
                        paragraph_id=str(p_num),
                        text=text,
                    ))
                    p_num += 1
                current_para = []
        else:
            current_para.append(line)
            
    if current_para:
        text = " ".join(current_para)
        if len(text) > 40:
            paragraphs.append(LegalParagraph(
                paragraph_id=str(p_num),
                text=text,
            ))
            
    return paragraphs
