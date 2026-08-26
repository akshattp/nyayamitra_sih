"""Law Firm Firestore service — CRUD for firms, lawyers, clients, cases."""
from __future__ import annotations

import logging
import secrets
import string
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from firebase_admin import auth as firebase_auth

from app.services.firebase_service import get_firestore

logger = logging.getLogger(__name__)


def _utcnow() -> str:
    return datetime.now(timezone.utc).isoformat()


def _generate_firm_code() -> str:
    """Generate a unique firm code like LAW-7F42K9."""
    chars = string.ascii_uppercase + string.digits
    while True:
        code = "LAW-" + "".join(secrets.choice(chars) for _ in range(6))
        db = get_firestore()
        existing = list(db.collection("law_firms").where("firm_code", "==", code).limit(1).stream())
        if not existing:
            return code


# ────────────────────────────── FIRM REGISTRATION ──────────────────────────────

async def register_law_firm(data: Dict[str, Any]) -> Dict[str, Any]:
    """Register a new law firm + create its admin account in Firebase Auth + Firestore."""
    db = get_firestore()

    # Check duplicate firm email
    existing = list(db.collection("law_firms").where("email", "==", data["firm_email"]).limit(1).stream())
    if existing:
        raise ValueError("A firm with this email already exists.")

    # Create Firebase Auth account for the admin
    try:
        user_record = firebase_auth.create_user(
            email=data["admin_email"],
            password=data["password"],
            display_name=data["admin_name"],
        )
    except firebase_auth.EmailAlreadyExistsError:
        raise ValueError("An account with this admin email already exists.")

    firm_code = _generate_firm_code()
    firm_id = db.collection("law_firms").document().id

    # Create firm document — status=pending (needs SaaS admin approval)
    firm_doc = {
        "firm_name": data["firm_name"],
        "email": data["firm_email"],
        "phone": data.get("phone", ""),
        "address": data.get("address", ""),
        "firm_code": firm_code,
        "admin_uid": user_record.uid,
        "status": "pending",  # pending | approved | rejected
        "created_at": _utcnow(),
        "updated_at": _utcnow(),
    }
    db.collection("law_firms").document(firm_id).set(firm_doc)

    # Create admin user profile in firm_users
    user_profile = {
        "uid": user_record.uid,
        "name": data["admin_name"],
        "email": data["admin_email"],
        "role": "firm_admin",
        "firm_id": firm_id,
        "firm_name": data["firm_name"],
        "status": "active",
        "created_at": _utcnow(),
    }
    db.collection("firm_users").document(user_record.uid).set(user_profile)

    return {
        "firm_id": firm_id,
        "firm_code": firm_code,
        "admin_uid": user_record.uid,
        "status": "pending",
        "message": "Firm registered successfully. Awaiting SaaS admin approval.",
    }


# ────────────────────────────── FIRM CODE VALIDATION ──────────────────────────

async def validate_firm_code(code: str) -> Optional[Dict[str, Any]]:
    """Validate a firm code and return the firm if found and approved."""
    db = get_firestore()
    docs = list(db.collection("law_firms").where("firm_code", "==", code).limit(1).stream())
    if not docs:
        return None
    firm = docs[0].to_dict()
    firm["id"] = docs[0].id
    return firm


# ────────────────────────────── LAWYER REGISTRATION ───────────────────────────

async def register_lawyer(data: Dict[str, Any]) -> Dict[str, Any]:
    """Register a lawyer using a firm code."""
    firm = await validate_firm_code(data["firm_code"])
    if not firm:
        raise ValueError("Invalid or inactive Firm Code. Please contact your law firm administrator.")
    if firm.get("status") != "approved":
        raise ValueError("This firm is not yet approved. Please contact the platform administrator.")

    # Create Firebase Auth account
    try:
        user_record = firebase_auth.create_user(
            email=data["email"],
            password=data["password"],
            display_name=data["name"],
        )
    except firebase_auth.EmailAlreadyExistsError:
        raise ValueError("An account with this email already exists.")

    # Create lawyer profile
    user_profile = {
        "uid": user_record.uid,
        "name": data["name"],
        "email": data["email"],
        "phone": data.get("phone", ""),
        "specialization": data.get("specialization", ""),
        "bar_council_id": data.get("bar_council_id", ""),
        "role": "lawyer",
        "firm_id": firm["id"],
        "firm_name": firm.get("firm_name", ""),
        "status": "active",
        "created_at": _utcnow(),
    }
    db = get_firestore()
    db.collection("firm_users").document(user_record.uid).set(user_profile)

    return {
        "uid": user_record.uid,
        "firm_id": firm["id"],
        "firm_name": firm.get("firm_name", ""),
        "message": "Lawyer registered successfully.",
    }


# ────────────────────────────── USER PROFILE FETCH ────────────────────────────

async def get_user_profile(uid: str) -> Optional[Dict[str, Any]]:
    """Fetch a firm user profile by UID."""
    db = get_firestore()
    doc = db.collection("firm_users").document(uid).get()
    if doc.exists:
        profile = doc.to_dict()
        profile["uid"] = uid
        return profile
    return None


# ────────────────────────────── FIRM DASHBOARD ────────────────────────────────

async def get_firm_dashboard(firm_id: str) -> Dict[str, Any]:
    """Get aggregated dashboard stats for a firm."""
    db = get_firestore()

    # Cases
    cases_ref = db.collection("firm_cases").where("firm_id", "==", firm_id)
    cases = [d.to_dict() | {"id": d.id} for d in cases_ref.stream()]
    total = len(cases)
    active = sum(1 for c in cases if c.get("status") == "active")
    pending = sum(1 for c in cases if c.get("status") == "pending")
    closed = sum(1 for c in cases if c.get("status") == "closed")

    # Lawyers
    lawyers_ref = db.collection("firm_users").where("firm_id", "==", firm_id).where("role", "==", "lawyer")
    lawyers = [d.to_dict() | {"uid": d.id} for d in lawyers_ref.stream()]

    # Clients
    clients_ref = db.collection("firm_clients").where("firm_id", "==", firm_id)
    clients = [d.to_dict() | {"id": d.id} for d in clients_ref.stream()]

    # Recent cases (last 10)
    recent_cases = sorted(cases, key=lambda c: c.get("created_at", ""), reverse=True)[:10]

    # Recent activity
    activity_ref = (
        db.collection("firm_activity")
        .where("firm_id", "==", firm_id)
        .order_by("timestamp", direction="DESCENDING")
        .limit(20)
    )
    activities = []
    try:
        activities = [d.to_dict() | {"id": d.id} for d in activity_ref.stream()]
    except Exception:
        pass

    # Cases per lawyer
    lawyer_workload = []
    for lawyer in lawyers:
        assigned = sum(
            1 for c in cases
            if lawyer.get("uid") in (c.get("assigned_lawyers") or [])
        )
        lawyer_workload.append({
            "name": lawyer.get("name", ""),
            "uid": lawyer.get("uid", ""),
            "assigned_cases": assigned,
            "status": lawyer.get("status", "active"),
        })

    return {
        "overview": {
            "total_cases": total,
            "active_cases": active,
            "pending_cases": pending,
            "closed_cases": closed,
            "total_lawyers": len(lawyers),
            "total_clients": len(clients),
        },
        "recent_cases": recent_cases,
        "recent_activity": activities,
        "lawyer_workload": lawyer_workload,
    }


# ────────────────────────────── LAWYER MANAGEMENT ─────────────────────────────

async def get_firm_lawyers(firm_id: str) -> List[Dict[str, Any]]:
    db = get_firestore()
    docs = db.collection("firm_users").where("firm_id", "==", firm_id).where("role", "==", "lawyer").stream()
    return [d.to_dict() | {"uid": d.id} for d in docs]


async def update_lawyer_status(firm_id: str, uid: str, new_status: str) -> Dict[str, Any]:
    db = get_firestore()
    doc_ref = db.collection("firm_users").document(uid)
    doc = doc_ref.get()
    if not doc.exists or doc.to_dict().get("firm_id") != firm_id:
        raise ValueError("Lawyer not found in this firm.")
    doc_ref.update({"status": new_status, "updated_at": _utcnow()})
    return {"uid": uid, "status": new_status}


# ────────────────────────────── CLIENT MANAGEMENT ─────────────────────────────

async def get_firm_clients(firm_id: str) -> List[Dict[str, Any]]:
    db = get_firestore()
    docs = db.collection("firm_clients").where("firm_id", "==", firm_id).stream()
    return [d.to_dict() | {"id": d.id} for d in docs]


async def create_client(firm_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
    db = get_firestore()
    client_doc = {
        "name": data["name"],
        "email": data.get("email", ""),
        "phone": data.get("phone", ""),
        "company": data.get("company", ""),
        "address": data.get("address", ""),
        "firm_id": firm_id,
        "created_at": _utcnow(),
        "updated_at": _utcnow(),
    }
    doc_ref = db.collection("firm_clients").add(client_doc)
    client_doc["id"] = doc_ref[1].id
    return client_doc


async def get_client(firm_id: str, client_id: str) -> Optional[Dict[str, Any]]:
    db = get_firestore()
    doc = db.collection("firm_clients").document(client_id).get()
    if doc.exists:
        data = doc.to_dict()
        if data.get("firm_id") == firm_id:
            data["id"] = client_id
            return data
    return None


async def update_client(firm_id: str, client_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
    db = get_firestore()
    doc_ref = db.collection("firm_clients").document(client_id)
    doc = doc_ref.get()
    if not doc.exists or doc.to_dict().get("firm_id") != firm_id:
        raise ValueError("Client not found in this firm.")
    data["updated_at"] = _utcnow()
    doc_ref.update(data)
    return {"id": client_id, **data}


# ────────────────────────────── CASE MANAGEMENT ───────────────────────────────

async def get_firm_cases(firm_id: str, status_filter: Optional[str] = None) -> List[Dict[str, Any]]:
    db = get_firestore()
    query = db.collection("firm_cases").where("firm_id", "==", firm_id)
    if status_filter:
        query = query.where("status", "==", status_filter)
    return [d.to_dict() | {"id": d.id} for d in query.stream()]


async def create_case(firm_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
    db = get_firestore()
    case_doc = {
        "title": data["title"],
        "case_number": data.get("case_number", ""),
        "description": data.get("description", ""),
        "case_type": data.get("case_type", "civil"),
        "status": "pending",
        "client_id": data.get("client_id", ""),
        "client_name": data.get("client_name", ""),
        "assigned_lawyers": data.get("assigned_lawyers", []),
        "priority": data.get("priority", "medium"),
        "court": data.get("court", ""),
        "next_hearing": data.get("next_hearing", ""),
        "firm_id": firm_id,
        "created_at": _utcnow(),
        "updated_at": _utcnow(),
    }
    doc_ref = db.collection("firm_cases").add(case_doc)
    case_doc["id"] = doc_ref[1].id

    # Log activity
    await _log_activity(firm_id, case_doc["id"], "Case created", f"New case: {data['title']}")

    return case_doc


async def get_case(firm_id: str, case_id: str) -> Optional[Dict[str, Any]]:
    db = get_firestore()
    doc = db.collection("firm_cases").document(case_id).get()
    if doc.exists:
        data = doc.to_dict()
        if data.get("firm_id") == firm_id:
            data["id"] = case_id
            # Fetch activity
            activity_ref = (
                db.collection("firm_activity")
                .where("firm_id", "==", firm_id)
                .where("case_id", "==", case_id)
                .order_by("timestamp", direction="DESCENDING")
                .limit(50)
            )
            try:
                data["activity"] = [a.to_dict() | {"id": a.id} for a in activity_ref.stream()]
            except Exception:
                data["activity"] = []
            return data
    return None


async def update_case(firm_id: str, case_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
    db = get_firestore()
    doc_ref = db.collection("firm_cases").document(case_id)
    doc = doc_ref.get()
    if not doc.exists or doc.to_dict().get("firm_id") != firm_id:
        raise ValueError("Case not found in this firm.")
    data["updated_at"] = _utcnow()
    doc_ref.update(data)

    await _log_activity(firm_id, case_id, "Case updated", f"Fields updated: {', '.join(data.keys())}")
    return {"id": case_id, **data}


async def assign_lawyer_to_case(firm_id: str, case_id: str, lawyer_uid: str) -> Dict[str, Any]:
    db = get_firestore()
    doc_ref = db.collection("firm_cases").document(case_id)
    doc = doc_ref.get()
    if not doc.exists or doc.to_dict().get("firm_id") != firm_id:
        raise ValueError("Case not found in this firm.")

    # Verify lawyer belongs to firm
    lawyer_doc = db.collection("firm_users").document(lawyer_uid).get()
    if not lawyer_doc.exists or lawyer_doc.to_dict().get("firm_id") != firm_id:
        raise ValueError("Lawyer not found in this firm.")

    case_data = doc.to_dict()
    lawyers = case_data.get("assigned_lawyers", [])
    if lawyer_uid not in lawyers:
        lawyers.append(lawyer_uid)
        doc_ref.update({"assigned_lawyers": lawyers, "updated_at": _utcnow()})

    lawyer_name = lawyer_doc.to_dict().get("name", "Unknown")
    await _log_activity(firm_id, case_id, "Lawyer assigned", f"{lawyer_name} assigned to case")
    return {"case_id": case_id, "assigned_lawyers": lawyers}


async def add_case_activity(firm_id: str, case_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
    """Add a manual activity entry to a case."""
    # Verify case belongs to firm
    db = get_firestore()
    doc = db.collection("firm_cases").document(case_id).get()
    if not doc.exists or doc.to_dict().get("firm_id") != firm_id:
        raise ValueError("Case not found in this firm.")

    return await _log_activity(
        firm_id, case_id,
        data.get("action", "Note added"),
        data.get("description", ""),
        data.get("user_name", "System"),
    )


async def _log_activity(
    firm_id: str, case_id: str, action: str, description: str, user_name: str = "System"
) -> Dict[str, Any]:
    db = get_firestore()
    entry = {
        "firm_id": firm_id,
        "case_id": case_id,
        "action": action,
        "description": description,
        "user_name": user_name,
        "timestamp": _utcnow(),
    }
    doc_ref = db.collection("firm_activity").add(entry)
    entry["id"] = doc_ref[1].id
    return entry


# ────────────────────────────── FIRM PROFILE ──────────────────────────────────

async def get_firm_profile(firm_id: str) -> Optional[Dict[str, Any]]:
    db = get_firestore()
    doc = db.collection("law_firms").document(firm_id).get()
    if doc.exists:
        data = doc.to_dict()
        data["id"] = firm_id
        return data
    return None


async def update_firm_profile(firm_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
    db = get_firestore()
    doc_ref = db.collection("law_firms").document(firm_id)
    doc = doc_ref.get()
    if not doc.exists:
        raise ValueError("Firm not found.")
    # Don't allow updating firm_code or admin_uid
    safe_fields = {k: v for k, v in data.items() if k not in ("firm_code", "admin_uid", "status", "id")}
    safe_fields["updated_at"] = _utcnow()
    doc_ref.update(safe_fields)
    return {"id": firm_id, **safe_fields}


# ────────────────────────────── SAAS ADMIN ────────────────────────────────────

async def get_all_firm_requests() -> List[Dict[str, Any]]:
    """Get all firm registration requests (for SaaS admin)."""
    db = get_firestore()
    docs = db.collection("law_firms").order_by("created_at", direction="DESCENDING").stream()
    return [d.to_dict() | {"id": d.id} for d in docs]


async def update_firm_status(firm_id: str, new_status: str) -> Dict[str, Any]:
    """Approve or reject a firm (SaaS admin only)."""
    db = get_firestore()
    doc_ref = db.collection("law_firms").document(firm_id)
    doc = doc_ref.get()
    if not doc.exists:
        raise ValueError("Firm not found.")
    if new_status not in ("approved", "rejected", "pending"):
        raise ValueError("Invalid status.")
    doc_ref.update({"status": new_status, "updated_at": _utcnow()})
    return {"id": firm_id, "status": new_status}


async def setup_saas_admin(uid: str, email: str) -> Dict[str, Any]:
    """Register a SaaS admin (one-time setup)."""
    db = get_firestore()
    db.collection("saas_admins").document(uid).set({
        "uid": uid,
        "email": email,
        "role": "saas_admin",
        "created_at": _utcnow(),
    })
    return {"uid": uid, "role": "saas_admin"}
