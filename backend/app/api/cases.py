"""Cases API routes."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.firebase_service import get_case_results, get_all_cases, delete_case_results

router = APIRouter()


class CreateCaseRequest(BaseModel):
    title: str
    case_number: str | None = None
    court: str | None = None
    jurisdiction: str | None = None
    case_type: str | None = None
    description: str | None = None


@router.post("/cases")
async def create_case(body: CreateCaseRequest):
    """Create a case record (metadata stored in Firestore client-side)."""
    # Firestore writes happen client-side via Firebase SDK
    # Backend validates request structure
    return {"message": "Case creation handled client-side via Firestore."}


@router.get("/cases")
async def get_all_cases_endpoint():
    """Fetch all recently processed cases from Firestore."""
    cases = await get_all_cases()
    return {"cases": cases}


@router.get("/cases/{case_id}")
async def get_case(case_id: str):
    """Fetch previously processed case details from Firestore."""
    data = await get_case_results(case_id)
    if not data:
        raise HTTPException(status_code=404, detail="Case not found or not yet processed.")
    return data


@router.delete("/cases/{case_id}")
async def delete_case(case_id: str):
    """Delete a case from Firestore."""
    success = await delete_case_results(case_id)
    if not success:
        raise HTTPException(status_code=500, detail="Failed to delete case.")
    return {"message": f"Case {case_id} deleted successfully."}
