import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from agents.retrieval import build_index_from_files
from config import CORPUS_STATUTES_PATH, CORPUS_PRECEDENTS_PATH, FASTAPI_HOST, FASTAPI_PORT
from routes import case, ministry

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Pre-build semantic retrieval vector index
    print("[NyayaMitra Startup] Indexing statutory and precedent bare act chunks...")
    if os.path.exists(CORPUS_STATUTES_PATH) and os.path.exists(CORPUS_PRECEDENTS_PATH):
        build_index_from_files(CORPUS_STATUTES_PATH, CORPUS_PRECEDENTS_PATH)
        print("[NyayaMitra Startup] RAG Knowledge Index is warm and active.")
    else:
        print("[NyayaMitra Startup Warning] Corpus files not found at configured paths.")
    yield
    # Shutdown
    print("[NyayaMitra Shutdown] Terminating services cleanly.")

app = FastAPI(
    title="NyayaMitra AI — Legal Decision Support & Statutory Triage API",
    description="Smart India Hackathon (SIH 2026) | Team Prompt Crew (SIH26_145)\n"
                "Deterministic citation verification (NyayaGuard) + Statutory deadline arithmetic triage.",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for frontend integrations
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Routes
app.include_router(case.router, prefix="/case", tags=["Lawyer Portal & Case Research"])
app.include_router(ministry.router, prefix="/ministry", tags=["Ministry Pendency Dashboard"])

@app.get("/")
async def root():
    return {
        "system": "NyayaMitra AI",
        "team": "Prompt Crew (SIH26_145)",
        "status": "Operational",
        "endpoints": {
            "case_analysis": "/case/analyze",
            "ministry_dashboard": "/ministry/dashboard",
            "docs": "/docs"
        }
    }

@app.get("/health")
async def health():
    return {"status": "healthy", "nyayaguard": "active", "priority_engine": "active"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=FASTAPI_HOST, port=FASTAPI_PORT, reload=True)
