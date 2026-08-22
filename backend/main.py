from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import dashboard, cases, search, knowledge_base, evaluation, settings, gov

app = FastAPI(title="NyayaMitra API", version="1.0.0")

# Setup CORS for the Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4028", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dashboard.router)
app.include_router(cases.router)
app.include_router(search.router)
app.include_router(knowledge_base.router)
app.include_router(evaluation.router)
app.include_router(settings.router)
app.include_router(gov.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to NyayaMitra API"}
