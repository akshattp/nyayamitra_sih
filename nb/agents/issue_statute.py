from typing import List, Dict, Any
from models.schemas import CaseFacts, LegalIssue
from agents.llm_client import call_gemini_json

SYSTEM_PROMPT = """You are a senior Indian commercial court legal researcher.
Given the extracted case facts, identify the core legal issues and propose candidate Indian statutory frameworks (e.g. Commercial Courts Act 2015, CPC Order VIII, Indian Contract Act 1872).
Output ONLY a JSON array matching:
[
  {
    "issue": "Specific legal question regarding procedural timeline or substantive breach",
    "candidate_statutes": ["Commercial Courts Act 2015", "CPC Order VIII Rule 1", "Indian Contract Act Section 73"]
  }
]"""

def extract_issues_dynamically(facts: CaseFacts) -> List[LegalIssue]:
    """
    Dynamically formulates legal issues based on actual extracted facts and document context.
    """
    issues: List[LegalIssue] = []
    facts_combined = " ".join(facts.key_facts).lower() + " " + facts.claim_type
    
    # 1. Procedural Timeline / Written Statement Issue
    if "written statement" in facts_combined or "summons" in facts_combined or "120 days" in facts_combined or facts.key_dates.get("summons_served_date"):
        issues.append(
            LegalIssue(
                issue=f"Whether the Defendant ({facts.parties[-1] if len(facts.parties) > 1 else 'Defendant'}) has forfeited the statutory right to file a Written Statement under Order VIII Rule 1 CPC and the Commercial Courts Act, 2015 post 120-day limit.",
                candidate_statutes=["Order VIII Rule 1 CPC", "Order VIII Rule 10 CPC", "SCG Contracts Supreme Court precedent"]
            )
        )

    # 2. Section 12A Mediation Issue
    if "mediation" in facts_combined or "section 12a" in facts_combined or "non-starter" in facts_combined or "pre-institution" in facts_combined:
        issues.append(
            LegalIssue(
                issue=f"Whether the commercial suit instituted by {facts.parties[0]} complies with mandatory pre-institution mediation requirements under Section 12A of the Commercial Courts Act, 2015.",
                candidate_statutes=["Section 12A Commercial Courts Act 2015", "Patil Automation Supreme Court precedent"]
            )
        )

    # 3. Contractual / Substantive Relief Issue
    if "liquidated damages" in facts_combined or "penalty" in facts_combined or "section 74" in facts_combined:
        issues.append(
            LegalIssue(
                issue=f"Whether the Plaintiff is entitled to liquidated damages without mandatory proof of actual financial loss under Section 74 of the Indian Contract Act, 1872.",
                candidate_statutes=["Section 74 Indian Contract Act 1872", "ONGC v. Saw Pipes Supreme Court precedent"]
            )
        )
    elif "time is essence" in facts_combined or "section 55" in facts_combined or "delay" in facts_combined:
        issues.append(
            LegalIssue(
                issue=f"Whether time was the essence of the commercial contract under Section 55 of the Indian Contract Act, 1872 entitling the party to avoid or claim compensation.",
                candidate_statutes=["Section 55 Indian Contract Act 1872", "Section 73 Indian Contract Act 1872"]
            )
        )
    else:
        issues.append(
            LegalIssue(
                issue=f"Whether the Plaintiff is entitled to recover damages and unpaid dues for commercial breach of contract under Section 73 of the Indian Contract Act, 1872.",
                candidate_statutes=["Section 73 Indian Contract Act 1872", "Commercial Courts Act 2015"]
            )
        )

    # 4. Default Case Management Hearing Issue if none of the above
    if len(issues) < 2:
        issues.append(
            LegalIssue(
                issue="Whether the proceedings must adhere to the 4-week Case Management Hearing timeline under Order XV-A Rule 1 CPC.",
                candidate_statutes=["Order XV-A Rule 1 CPC", "Order XV-A Rule 8 CPC"]
            )
        )

    return issues

def extract_issues(facts: CaseFacts) -> List[LegalIssue]:
    """
    Agent 2: Formulates structured legal issues for vector retrieval.
    """
    facts_json = facts.model_dump_json()
    prompt = f"Case Facts:\n{facts_json}"
    
    gemini_res = call_gemini_json(prompt, system_instruction=SYSTEM_PROMPT)
    if gemini_res and isinstance(gemini_res, list) and len(gemini_res) > 0:
        try:
            return [LegalIssue(**item) for item in gemini_res]
        except Exception:
            pass
            
    return extract_issues_dynamically(facts)
