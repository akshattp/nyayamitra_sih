from fastapi import APIRouter

router = APIRouter(prefix="/api/knowledge-base", tags=["Knowledge Base"])

@router.get("/folders")
def get_folders():
    return [
        {"name": "Constitutional Law", "files": 124, "size": "4.2 GB"}
    ]

@router.get("/files")
def get_files():
    return [
        {"name": "Supreme_Court_Guidelines.pdf", "type": "PDF", "size": "2.4 MB"}
    ]
