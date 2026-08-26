"""Firebase Admin SDK Service for server-side persistence."""
from __future__ import annotations

import logging
from typing import Any, Dict

import firebase_admin
from firebase_admin import credentials, firestore
from app.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

_db: firestore.Client | None = None

def init_firebase() -> None:
    """Initialize Firebase Admin SDK if not already initialized."""
    if firebase_admin._apps:
        return
    try:
        if settings.firebase_credentials_path and settings.firebase_credentials_path.strip() != "":
            cred = credentials.Certificate(settings.firebase_credentials_path)
        elif settings.firebase_project_id:
            # Use env vars
            cred_dict = {
                "type": "service_account",
                "project_id": settings.firebase_project_id,
                "private_key": settings.firebase_private_key.replace("\\n", "\n"),
                "client_email": settings.firebase_client_email,
                "token_uri": "https://oauth2.googleapis.com/token",
            }
            cred = credentials.Certificate(cred_dict)
        else:
            # Default application credentials
            cred = credentials.ApplicationDefault()

        firebase_admin.initialize_app(cred)
        logger.info("Firebase Admin initialized successfully.")
    except Exception as exc:
        logger.error(f"Failed to initialize Firebase Admin: {exc}")
        raise

def get_firestore() -> firestore.Client:
    global _db
    if _db is not None:
        return _db
    
    init_firebase()
    
    try:
        _db = firestore.client()
        return _db
    except Exception as exc:
        logger.error(f"Failed to initialize Firestore Client: {exc}")
        raise

async def save_case_results(case_id: str, case_data: Dict[str, Any]) -> None:
    """Save extracted case details to Firestore cases collection."""
    try:
        db = get_firestore()
        doc_ref = db.collection("cases").document(case_id)
        # using merge=True to not overwrite existing manual fields (like title, description) entirely
        doc_ref.set(case_data, merge=True)
        logger.info(f"Successfully saved case {case_id} to Firestore.")
    except Exception as exc:
        logger.error(f"Firestore save error for case {case_id}: {exc}")

async def get_case_results(case_id: str) -> Dict[str, Any] | None:
    """Read extracted case details from Firestore."""
    try:
        db = get_firestore()
        doc = db.collection("cases").document(case_id).get()
        if doc.exists:
            d = doc.to_dict()
            d["id"] = case_id
            return d
        return None
    except Exception as exc:
        logger.error(f"Firestore read error for case {case_id}: {exc}")
        return None

async def get_all_cases() -> list[Dict[str, Any]]:
    """Fetch all processed cases from Firestore."""
    try:
        db = get_firestore()
        docs = db.collection("cases").limit(50).stream()
        cases = []
        for doc in docs:
            d = doc.to_dict()
            d["id"] = doc.id
            cases.append(d)
        return cases
    except Exception as exc:
        logger.error(f"Firestore read all cases error: {exc}")
        return []

async def delete_case_results(case_id: str) -> bool:
    """Delete a case from Firestore."""
    try:
        db = get_firestore()
        db.collection("cases").document(case_id).delete()
        logger.info(f"Successfully deleted case {case_id} from Firestore.")
        return True
    except Exception as exc:
        logger.error(f"Firestore delete error for case {case_id}: {exc}")
        return False
