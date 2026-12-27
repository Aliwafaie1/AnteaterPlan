
from fastapi import FastAPI

from app.api.courses import router as courses_router
from app.api.plans import router as plans_router
from app.api.saved_plans import router as saved_plans_router
from fastapi.middleware.cors import CORSMiddleware
from app.api.degrees import router as degrees_router

app = FastAPI(
    title="AnteaterPlan API",
    description=(
        "Intelligent academic planning platform "
        "for UCI students."
    ),
    version="0.1.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Content-Type"]
)


app.include_router(
    courses_router,
    prefix="/api/v1"
)

app.include_router(
    plans_router,
    prefix="/api/v1"
)

app.include_router(
    saved_plans_router,
    prefix="/api/v1"
)

app.include_router(
    degrees_router,
    prefix="/api/v1"
)

@app.get("/")
def root():
    return {"message": "Welcome to AnteaterPlan"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
