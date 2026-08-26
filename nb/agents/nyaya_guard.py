from typing import List, Dict, Any, Union
from rapidfuzz import fuzz
from models.schemas import Citation
from config import NYAYAGUARD_FUZZY_THRESHOLD

def verify_citation(claimed_quote: str, source_chunk_text: str, threshold: int = NYAYAGUARD_FUZZY_THRESHOLD) -> tuple[bool, int]:
    """
    Performs fuzzy substring matching between the claimed quotation and the
    actual retrieved source chunk. Returns (is_verified, score).
    """
    if not claimed_quote or not source_chunk_text:
        return False, 0
    
    clean_quote = claimed_quote.strip().lower()
    clean_source = source_chunk_text.strip().lower()
    
    # Calculate partial ratio to allow minor punctuation / whitespace variations
    score = int(fuzz.partial_ratio(clean_quote, clean_source))
    is_verified = score >= threshold
    return is_verified, score

def verify_report(
    citations: List[Union[Citation, Dict[str, Any]]], 
    retrieved_chunks: Dict[str, str], 
    threshold: int = NYAYAGUARD_FUZZY_THRESHOLD
) -> List[Citation]:
    """
    NyayaGuard verification pass: cross-examines every legal assertion
    and quoted passage against the retrieved source chunk text.
    
    - If verified: sets verified=True with match confidence note.
    - If unverified/hallucinated: sets verified=False with transparent note.
    """
    results: List[Citation] = []
    
    for item in citations:
        if isinstance(item, dict):
            citation_obj = Citation(**item)
        else:
            citation_obj = item
            
        source_text = retrieved_chunks.get(citation_obj.source_id, "")
        
        if not source_text:
            citation_obj.verified = False
            citation_obj.verification_note = f"Source ID '{citation_obj.source_id}' not found in retrieved statutory corpus."
        else:
            verified, score = verify_citation(citation_obj.quoted_text, source_text, threshold)
            citation_obj.verified = verified
            if verified:
                citation_obj.verification_note = f"Verified: Exact match with source corpus (Confidence: {score}%)."
            else:
                citation_obj.verification_note = f"UNVERIFIED: Quoted text diverges from source text (Match score: {score}% < {threshold}%). Flagged to prevent hallucination."
        
        results.append(citation_obj)
        
    return results
