
from fastapi import FastAPI

from app.api.courses import router as courses_router
from app.api.plans import router as plans_router
from app.api.saved_plans import router as saved_plans_router

app = FastAPI(
    title="AnteaterPlan API",
    description=(
        "Intelligent academic planning platform "
        "for UCI students."
    ),
    version="0.1.0"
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

@app.get("/")
def root():
    return {"message": "Welcome to AnteaterPlan"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
