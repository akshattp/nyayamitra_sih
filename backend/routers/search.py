from fastapi import APIRouter

router = APIRouter(prefix="/api/search", tags=["Search"])

@router.get("/")
def global_search(q: str = "", category: str = "All"):
    return {
        "query": q,
        "category": category,
        "results": [
            {"id": 1, "title": f"Result for {q}", "type": "Case"}
        ]
    }
