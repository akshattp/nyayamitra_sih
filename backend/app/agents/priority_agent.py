"""Statutory Priority Engine (Agent 6) — Pure Code (No LLM)."""
from datetime import date, timedelta
from typing import Any

from app.schemas import PriorityResult
from app.config import get_settings

def compute_priority(case_metadata: dict[str, Any], today: date | None = None) -> PriorityResult:
    """
    Priority/Triage Agent — PURE CODE (No LLM, zero hallucination risk).
    Performs statutory date arithmetic in strict compliance with the
    Commercial Courts Act, 2015 and amended Code of Civil Procedure (CPC).
    """
    settings = get_settings()
    if today is None:
        today = date.today()
        
    flags: list[str] = []
    
    # Helper to parse dates
    def parse_dt(val: Any) -> date | None:
        if val is None:
            return None
        if isinstance(val, date):
            return val
        try:
            from datetime import datetime
            
            # If it has a T or looks like ISO datetime
            if "T" in str(val) or len(str(val)) > 10:
                dt = datetime.fromisoformat(str(val).replace("Z", "+00:00"))
                return dt.date()
                
            return date.fromisoformat(str(val))
        except Exception:
            return None

    filing_date = parse_dt(case_metadata.get("filing_date"))
    adm_denial = parse_dt(case_metadata.get("admission_denial_date"))
    cmh_held = bool(case_metadata.get("cmh_held", False))
    cmh_first_date = parse_dt(case_metadata.get("cmh_first_date"))
    ws_due = parse_dt(case_metadata.get("written_statement_due"))
    ws_filed = bool(case_metadata.get("written_statement_filed", False))
    disposed = bool(case_metadata.get("disposed", False))
    case_age = float(case_metadata.get("case_age_years", 0.0))

    # 1. Case Management Hearing (CMH) 4-week window (Order XV-A Rule 1 CPC)
    if adm_denial and not cmh_held:
        cmh_deadline = adm_denial + timedelta(days=settings.cmh_deadline_days)
        if today > cmh_deadline:
            days_overdue = (today - cmh_deadline).days
            flags.append(f"CMH deadline BREACHED by {days_overdue} days (Order XV-A Rule 1 CPC: 4 weeks post admission/denial).")
        elif 0 <= (cmh_deadline - today).days <= 7:
            days_left = (cmh_deadline - today).days
            flags.append(f"CMH deadline approaching ({days_left} days remaining).")

    # 2. Written Statement 120-day outer limit (Order VIII Rule 1 CPC & SCG Contracts SC Ruling)
    if ws_due and not ws_filed:
        if today > ws_due:
            days_overdue = (today - ws_due).days
            flags.append(f"Written statement deadline BREACHED by {days_overdue} days — Right to file defence stands forfeited under Order VIII Rule 1 CPC & SCG Contracts (2019).")
        elif 0 <= (ws_due - today).days <= 14:
            days_left = (ws_due - today).days
            flags.append(f"Written statement deadline approaching ({days_left} days remaining before forfeiture).")

    # 3. 6-Month Trial Disposal Window from 1st CMH (Order XV-A Rule 8 CPC)
    if cmh_first_date and not disposed:
        disposal_deadline = cmh_first_date + timedelta(days=settings.disposal_deadline_days)
        if today > disposal_deadline:
            days_overdue = (today - disposal_deadline).days
            flags.append(f"6-month statutory trial disposal window BREACHED by {days_overdue} days (Order XV-A Rule 8 CPC).")

    # 4. Long Pendency Priority Track
    if case_age >= settings.pendency_age_years:
        flags.append(f"Eligible for National Pendency Priority Track ({case_age:.1f} years pending).")

    # Determine Tier
    if any("BREACHED" in f for f in flags):
        tier = "Urgent"
    elif flags:
        tier = "Approaching deadline"
    else:
        tier = "Standard FIFO queue"

    return PriorityResult(tier=tier, flags=flags)
