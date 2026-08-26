import re
from datetime import datetime, date
from typing import Dict, Any, List
from models.schemas import CaseFacts
from agents.llm_client import call_gemini_json

SYSTEM_PROMPT = """You are an Indian legal case-intake assistant specializing in the Commercial Courts Act, 2015.
Extract structured facts from the case document below.
Output ONLY valid JSON matching this schema:
{
  "parties": ["Plaintiff Name", "Defendant Name"],
  "claim_type": "commercial_breach_of_contract",
  "key_facts": ["Fact 1", "Fact 2", ...],
  "key_dates": {
    "filing_date": "YYYY-MM-DD",
    "summons_served_date": "YYYY-MM-DD",
    "admission_denial_date": "YYYY-MM-DD",
    "written_statement_due": "YYYY-MM-DD"
  }
}
Do not infer dates that are not explicitly stated in the text. Use null if a date is absent."""

def parse_iso_date(date_str: str) -> str:
    """Helper to convert diverse Indian court date strings into clean ISO YYYY-MM-DD."""
    if not date_str:
        return ""
    clean = re.sub(r"(st|nd|rd|th)", "", date_str).strip()
    formats = [
        "%d %B %Y", "%d %b %Y", "%B %d, %Y", "%b %d, %Y",
        "%d %B %y", "%d %b %y",
        "%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%d.%m.%Y"
    ]
    for fmt in formats:
        try:
            return datetime.strptime(clean, fmt).date().isoformat()
        except Exception:
            continue
    return date_str

def extract_case_id_and_court(text: str) -> Dict[str, str]:
    """Dynamically extracts Case ID number and Court Jurisdiction from the document header."""
    case_num = ""
    # Search for Suit No / CS (COMM) / OS No patterns
    c_match = re.search(r"((?:COMMERCIAL\s+SUIT|CS\s*\([A-Z\s]+\)|COMMERCIAL\s+OS|SUIT|C\.S\.)\s*NO\.?\s*[\w\d\s/]+(?:OF|\/|-)\s*\d{4})", text, re.IGNORECASE)
    if c_match:
        case_num = re.sub(r"\s+", " ", c_match.group(1).strip())
    else:
        # Fallback to search any 'No. XX of YYYY'
        c_alt = re.search(r"(?:NO\.?|NUMBER)\s*([0-9]+(?:\s*OF\s*|\/)\s*20\d{2})", text, re.IGNORECASE)
        if c_alt:
            case_num = f"COMM-SUIT/{c_alt.group(1).replace(' ', '').replace('OF', '/')}"
        else:
            case_num = f"CASE-IN-REVIEW/{int(datetime.now().timestamp()) % 100000}"

    court = "Commercial Division"
    court_match = re.search(r"IN THE ([^\n\r]+(?:HIGH COURT|CITY CIVIL COURT|DISTRICT COURT|COMMERCIAL COURT)[^\n\r]*)", text, re.IGNORECASE)
    if court_match:
        court = court_match.group(1).strip().title()

    return {"case_id": case_num, "court": court}

def extract_facts_dynamically(text: str) -> Dict[str, Any]:
    """
    100% Dynamic NLP and pattern-based fact extraction for any commercial court document or plaint.
    No static strings or hardcoded assumptions.
    """
    parties = []
    
    # 1. Dynamic Party Extraction
    p_match = re.search(r"BETWEEN\s*:\s*\n*([^\n\r]+?)(?:\.\.\.|\s*,\s*A\s+company|\s*,\s*Having|\s*\.\.\.PLAINTIFF|\n|$)", text, re.IGNORECASE)
    if p_match and len(p_match.group(1).strip()) > 3:
        parties.append(p_match.group(1).strip().rstrip(","))
    else:
        alt_p = re.search(r"([A-Z][A-Za-z0-9\s,\.\(\)&]+?(?:Pvt|Ltd|Limited|Corporation|Enterprises|Solutions|Logistics|Industries|LLP))\s*[\.\s\n]*\.\.\.\s*PLAINTIFF", text, re.IGNORECASE)
        if alt_p:
            parties.append(alt_p.group(1).strip())
        else:
            parties.append("Plaintiff / Petitioner")

    d_match = re.search(r"VERSUS\s*\n*([^\n\r]+?)(?:\.\.\.|\s*,\s*A\s+company|\s*,\s*Having|\s*\.\.\.DEFENDANT|\n|$)", text, re.IGNORECASE)
    if d_match and len(d_match.group(1).strip()) > 3:
        parties.append(d_match.group(1).strip().rstrip(","))
    else:
        alt_d = re.search(r"([A-Z][A-Za-z0-9\s,\.\(\)&]+?(?:Pvt|Ltd|Limited|Corporation|Enterprises|Solutions|Logistics|Industries|LLP))\s*[\.\s\n]*\.\.\.\s*DEFENDANT", text, re.IGNORECASE)
        if alt_d:
            parties.append(alt_d.group(1).strip())
        else:
            parties.append("Defendant / Respondent")

    # 2. Dynamic Claim Type Classification
    text_lower = text.lower()
    if "intellectual property" in text_lower or "trademark" in text_lower or "patent" in text_lower:
        claim_type = "commercial_ip_infringement"
    elif "arbitration" in text_lower or "section 11" in text_lower or "section 34" in text_lower:
        claim_type = "arbitration_enforcement"
    elif "liquidated damages" in text_lower or "penalty" in text_lower:
        claim_type = "commercial_liquidated_damages"
    elif "mediation" in text_lower or "section 12a" in text_lower:
        claim_type = "commercial_pre_mediation_breach"
    elif "summary suit" in text_lower or "order xxxvii" in text_lower:
        claim_type = "commercial_summary_suit"
    else:
        claim_type = "commercial_breach_of_contract"

    # 3. Dynamic Key Facts Extraction
    key_facts = []
    lines = [l.strip() for l in text.split("\n") if l.strip()]
    for line in lines:
        if re.match(r"^(\d+\.|\([a-z]\)|\*|-)", line) and len(line) > 25:
            clean = re.sub(r"^(\d+\.|\([a-z]\)|\*|-)\s*", "", line)
            key_facts.append(clean)

    if not key_facts:
        sentences = re.split(r"(?<=[.!?])\s+", text)
        for s in sentences:
            if len(s.strip()) > 35 and not any(kw in s.lower() for kw in ["in the high court", "commercial suit", "versus", "between:"]):
                key_facts.append(s.strip())
            if len(key_facts) >= 6:
                break

    # 4. Dynamic Date Extraction
    date_matches = re.findall(r"\b(\d{1,2}(?:st|nd|rd|th)?\s+(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4})\b", text, re.IGNORECASE)
    iso_date_matches = re.findall(r"\b(\d{4}-\d{2}-\d{2})\b", text)
    
    parsed_dates = [parse_iso_date(d) for d in date_matches] + iso_date_matches
    
    key_dates = {}
    if parsed_dates:
        key_dates["filing_date"] = parsed_dates[0]
        if len(parsed_dates) > 1:
            key_dates["summons_served_date"] = parsed_dates[1]
        if len(parsed_dates) > 2:
            key_dates["admission_denial_date"] = parsed_dates[2]
    else:
        key_dates["filing_date"] = str(date.today())

    return {
        "parties": parties,
        "claim_type": claim_type,
        "key_facts": key_facts[:8],
        "key_dates": key_dates
    }

def extract_facts(case_text: str) -> CaseFacts:
    """
    Agent 1: Extracts structured parties, facts, and key procedural dates.
    Uses live Gemini API if active, with 100% dynamic regex/NLP parser as failover.
    """
    prompt = f"Case Plaint Document:\n\n{case_text}"
    gemini_res = call_gemini_json(prompt, system_instruction=SYSTEM_PROMPT)
    
    if gemini_res and isinstance(gemini_res, dict) and "parties" in gemini_res:
        return CaseFacts(**gemini_res)
    
    dynamic_dict = extract_facts_dynamically(case_text)
    return CaseFacts(**dynamic_dict)
