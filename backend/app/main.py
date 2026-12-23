
from fastapi import FastAPI

app = FastAPI(
    title="AnteaterPlan API",
    description="Intelligent academic planning platform for UCI students.",
    version="0.1.0"
)


@app.get("/")
def root():
    return {"message": "Welcome to AnteaterPlan"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
