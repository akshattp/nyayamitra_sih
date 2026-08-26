"""Law Firm Portal API routes."""
from __future__ import annotations

import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, EmailStr, Field

from app.api.auth_middleware import (
    verify_firebase_token,
    get_current_user_profile,
    require_role,
)
from app.services import law_firm_service

logger = logging.getLogger(__name__)
router = APIRouter()


# ────────────────────────────── Pydantic Models ───────────────────────────────

class FirmRegisterRequest(BaseModel):
    firm_name: str = Field(..., min_length=2)
    firm_email: str
    admin_name: str = Field(..., min_length=2)
    admin_email: str
    password: str = Field(..., min_length=6)
    phone: str = ""
    address: str = ""


class LawyerRegisterRequest(BaseModel):
    firm_code: str = Field(..., min_length=4)
    name: str = Field(..., min_length=2)
    email: str
    password: str = Field(..., min_length=6)
    phone: str = ""
    specialization: str = ""
    bar_council_id: str = ""


class ClientCreateRequest(BaseModel):
    name: str = Field(..., min_length=1)
    email: str = ""
    phone: str = ""
    company: str = ""
    address: str = ""


class CaseCreateRequest(BaseModel):
    title: str = Field(..., min_length=2)
    case_number: str = ""
    description: str = ""
    case_type: str = "civil"
    client_id: str = ""
    client_name: str = ""
    assigned_lawyers: list[str] = []
    priority: str = "medium"
    court: str = ""
    next_hearing: str = ""


class CaseUpdateRequest(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    court: Optional[str] = None
    next_hearing: Optional[str] = None
    case_type: Optional[str] = None


class AssignLawyerRequest(BaseModel):
    lawyer_uid: str


class ActivityRequest(BaseModel):
    action: str = "Note added"
    description: str = ""
    user_name: str = ""


class FirmStatusRequest(BaseModel):
    status: str  # approved | rejected | pending


class FirmUpdateRequest(BaseModel):
    firm_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None


class ClientUpdateRequest(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    company: Optional[str] = None
    address: Optional[str] = None


# ────────────────────────────── PUBLIC ROUTES (no auth) ───────────────────────

@router.post("/law-firm/register")
async def register_firm(req: FirmRegisterRequest):
    """Register a new law firm (public — no auth needed)."""
    try:
        result = await law_firm_service.register_law_firm(req.model_dump())
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/law-firm/lawyer/register")
async def register_lawyer(req: LawyerRegisterRequest):
    """Register a lawyer with a firm code (public)."""
    try:
        result = await law_firm_service.register_lawyer(req.model_dump())
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/law-firm/validate-code/{code}")
async def validate_code(code: str):
    """Validate a firm code (public)."""
    firm = await law_firm_service.validate_firm_code(code)
    if not firm:
        raise HTTPException(status_code=404, detail="Invalid firm code.")
    return {"firm_name": firm.get("firm_name"), "status": firm.get("status")}


@router.get("/law-firm/user-profile")
async def get_user_profile(claims=Depends(verify_firebase_token)):
    """Get current user's firm profile."""
    uid = claims.get("uid", "")
    profile = await law_firm_service.get_user_profile(uid)
    if not profile:
        return {"uid": uid, "role": "none"}
    return profile


# ────────────────────────────── FIRM-SCOPED ROUTES (auth required) ────────────

def _validate_firm_access(profile: dict, firm_id: str):
    """Ensure user has access to this firm."""
    role = profile.get("role", "")
    if role == "saas_admin":
        return
    if profile.get("firm_id") != firm_id:
        raise HTTPException(status_code=403, detail="Access denied to this firm.")


# ── Dashboard ──
@router.get("/law-firm/{firm_id}/dashboard")
async def firm_dashboard(firm_id: str, profile=Depends(get_current_user_profile)):
    _validate_firm_access(profile, firm_id)
    return await law_firm_service.get_firm_dashboard(firm_id)


# ── Lawyers ──
@router.get("/law-firm/{firm_id}/lawyers")
async def list_lawyers(firm_id: str, profile=Depends(get_current_user_profile)):
    _validate_firm_access(profile, firm_id)
    return await law_firm_service.get_firm_lawyers(firm_id)


@router.patch("/law-firm/{firm_id}/lawyers/{uid}")
async def toggle_lawyer_status(
    firm_id: str, uid: str,
    status: str = Query(...),
    profile=Depends(get_current_user_profile),
):
    _validate_firm_access(profile, firm_id)
    if profile.get("role") not in ("firm_admin", "saas_admin"):
        raise HTTPException(status_code=403, detail="Only admins can change lawyer status.")
    try:
        return await law_firm_service.update_lawyer_status(firm_id, uid, status)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


# ── Clients ──
@router.get("/law-firm/{firm_id}/clients")
async def list_clients(firm_id: str, profile=Depends(get_current_user_profile)):
    _validate_firm_access(profile, firm_id)
    return await law_firm_service.get_firm_clients(firm_id)


@router.post("/law-firm/{firm_id}/clients")
async def create_client(firm_id: str, req: ClientCreateRequest, profile=Depends(get_current_user_profile)):
    _validate_firm_access(profile, firm_id)
    return await law_firm_service.create_client(firm_id, req.model_dump())


@router.get("/law-firm/{firm_id}/clients/{client_id}")
async def get_client(firm_id: str, client_id: str, profile=Depends(get_current_user_profile)):
    _validate_firm_access(profile, firm_id)
    client = await law_firm_service.get_client(firm_id, client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found.")
    return client


@router.patch("/law-firm/{firm_id}/clients/{client_id}")
async def update_client(firm_id: str, client_id: str, req: ClientUpdateRequest, profile=Depends(get_current_user_profile)):
    _validate_firm_access(profile, firm_id)
    data = {k: v for k, v in req.model_dump().items() if v is not None}
    try:
        return await law_firm_service.update_client(firm_id, client_id, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


# ── Cases ──
@router.get("/law-firm/{firm_id}/cases")
async def list_cases(
    firm_id: str,
    status_filter: Optional[str] = Query(None, alias="status"),
    profile=Depends(get_current_user_profile),
):
    _validate_firm_access(profile, firm_id)
    return await law_firm_service.get_firm_cases(firm_id, status_filter)


@router.post("/law-firm/{firm_id}/cases")
async def create_case(firm_id: str, req: CaseCreateRequest, profile=Depends(get_current_user_profile)):
    _validate_firm_access(profile, firm_id)
    return await law_firm_service.create_case(firm_id, req.model_dump())


@router.get("/law-firm/{firm_id}/cases/{case_id}")
async def get_case(firm_id: str, case_id: str, profile=Depends(get_current_user_profile)):
    _validate_firm_access(profile, firm_id)
    case = await law_firm_service.get_case(firm_id, case_id)
    if not case:
        raise HTTPException(status_code=404, detail="Case not found.")
    return case


@router.patch("/law-firm/{firm_id}/cases/{case_id}")
async def update_case(firm_id: str, case_id: str, req: CaseUpdateRequest, profile=Depends(get_current_user_profile)):
    _validate_firm_access(profile, firm_id)
    data = {k: v for k, v in req.model_dump().items() if v is not None}
    try:
        return await law_firm_service.update_case(firm_id, case_id, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/law-firm/{firm_id}/cases/{case_id}/assign")
async def assign_lawyer(firm_id: str, case_id: str, req: AssignLawyerRequest, profile=Depends(get_current_user_profile)):
    _validate_firm_access(profile, firm_id)
    if profile.get("role") not in ("firm_admin", "saas_admin"):
        raise HTTPException(status_code=403, detail="Only admins can assign lawyers.")
    try:
        return await law_firm_service.assign_lawyer_to_case(firm_id, case_id, req.lawyer_uid)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/law-firm/{firm_id}/cases/{case_id}/activity")
async def add_activity(firm_id: str, case_id: str, req: ActivityRequest, profile=Depends(get_current_user_profile)):
    _validate_firm_access(profile, firm_id)
    data = req.model_dump()
    if not data.get("user_name"):
        data["user_name"] = profile.get("name", "System")
    try:
        return await law_firm_service.add_case_activity(firm_id, case_id, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


# ── Firm Profile ──
@router.get("/law-firm/{firm_id}/profile")
async def get_profile(firm_id: str, profile=Depends(get_current_user_profile)):
    _validate_firm_access(profile, firm_id)
    firm = await law_firm_service.get_firm_profile(firm_id)
    if not firm:
        raise HTTPException(status_code=404, detail="Firm not found.")
    return firm


@router.patch("/law-firm/{firm_id}/profile")
async def update_profile(firm_id: str, req: FirmUpdateRequest, profile=Depends(get_current_user_profile)):
    _validate_firm_access(profile, firm_id)
    if profile.get("role") not in ("firm_admin", "saas_admin"):
        raise HTTPException(status_code=403, detail="Only admins can update firm profile.")
    data = {k: v for k, v in req.model_dump().items() if v is not None}
    try:
        return await law_firm_service.update_firm_profile(firm_id, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


# ────────────────────────────── SAAS ADMIN ROUTES ─────────────────────────────

@router.get("/saas-admin/firms")
async def list_all_firms(profile=Depends(get_current_user_profile)):
    if profile.get("role") != "saas_admin":
        raise HTTPException(status_code=403, detail="SaaS admin access required.")
    return await law_firm_service.get_all_firm_requests()


@router.patch("/saas-admin/firms/{firm_id}/status")
async def set_firm_status(firm_id: str, req: FirmStatusRequest, profile=Depends(get_current_user_profile)):
    if profile.get("role") != "saas_admin":
        raise HTTPException(status_code=403, detail="SaaS admin access required.")
    try:
        return await law_firm_service.update_firm_status(firm_id, req.status)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/saas-admin/setup")
async def setup_admin(claims=Depends(verify_firebase_token)):
    """One-time setup to make the current user a SaaS admin."""
    uid = claims.get("uid", "")
    email = claims.get("email", "")
    return await law_firm_service.setup_saas_admin(uid, email)
