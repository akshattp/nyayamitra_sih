from fastapi import APIRouter

router = APIRouter(prefix="/api/cases", tags=["Cases"])

@router.get("/")
def get_cases():
    return [
        {"id": 1, "name": "State vs. John Doe", "type": "Criminal", "status": "Active"}
    ]

@router.post("/")
def create_case(case_data: dict):
    return {"message": "Case created successfully", "data": case_data}
