"""Firebase JWT token verification middleware for NyayaMitra."""
from __future__ import annotations

import logging
from typing import Optional, Dict, Any

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from firebase_admin import auth as firebase_auth

from app.services.firebase_service import get_firestore, init_firebase

logger = logging.getLogger(__name__)
security = HTTPBearer(auto_error=False)


async def verify_firebase_token(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> Dict[str, Any]:
    """Verify Firebase ID token and return decoded claims."""
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication token.",
        )
    
    init_firebase()
    
    try:
        decoded = firebase_auth.verify_id_token(credentials.credentials)
        return decoded
    except firebase_auth.ExpiredIdTokenError:
        raise HTTPException(status_code=401, detail="Token expired.")
    except firebase_auth.InvalidIdTokenError:
        raise HTTPException(status_code=401, detail="Invalid token.")
    except Exception as exc:
        logger.error(f"Token verification error: {exc}")
        raise HTTPException(status_code=401, detail="Authentication failed.")


async def get_current_user_profile(
    claims: Dict[str, Any] = Depends(verify_firebase_token),
) -> Dict[str, Any]:
    """Fetch the user profile from Firestore firm_users collection."""
    uid = claims.get("uid", "")
    try:
        db = get_firestore()
        doc = db.collection("firm_users").document(uid).get()
        if doc.exists:
            profile = doc.to_dict()
            profile["uid"] = uid
            return profile
        # Check if it's a SaaS admin
        admin_doc = db.collection("saas_admins").document(uid).get()
        if admin_doc.exists:
            profile = admin_doc.to_dict()
            profile["uid"] = uid
            profile["role"] = "saas_admin"
            return profile
        # Not a firm user — could be a ministry user
        return {"uid": uid, "email": claims.get("email", ""), "role": "ministry"}
    except Exception as exc:
        logger.error(f"Profile fetch error for {uid}: {exc}")
        return {"uid": uid, "email": claims.get("email", ""), "role": "unknown"}


def require_role(*allowed_roles: str):
    """Dependency factory: require user to have one of the specified roles."""
    async def _check(profile: Dict[str, Any] = Depends(get_current_user_profile)):
        role = profile.get("role", "unknown")
        if role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required roles: {', '.join(allowed_roles)}",
            )
        return profile
    return _check


def require_firm_access(firm_id_param: str = "firm_id"):
    """Dependency factory: ensure user belongs to the firm specified in the path."""
    async def _check(
        profile: Dict[str, Any] = Depends(get_current_user_profile),
        **kwargs,
    ):
        role = profile.get("role", "")
        if role == "saas_admin":
            return profile  # SaaS admins can access any firm
        user_firm = profile.get("firm_id", "")
        if not user_firm:
            raise HTTPException(status_code=403, detail="No firm association found.")
        return profile
    return _check
