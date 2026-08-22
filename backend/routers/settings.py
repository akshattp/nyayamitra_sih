from fastapi import APIRouter

router = APIRouter(prefix="/api/settings", tags=["Settings"])

@router.get("/profile")
def get_profile():
    return {
        "first_name": "Priya",
        "last_name": "Sharma",
        "email": "priya.sharma@legalfirm.in",
        "bio": "Senior Advocate specializing in Constitutional and Criminal law."
    }

@router.put("/profile")
def update_profile(profile_data: dict):
    return {"message": "Profile updated successfully"}
