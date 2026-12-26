
from fastapi import APIRouter, HTTPException

from app.api.schemas import PlanRequest, PlanResponse
from app.services.planning import generate_academic_plan


router = APIRouter(
    prefix="/plans",
    tags=["Academic Plans"]
)


@router.post("/generate", response_model=PlanResponse)
def generate_plan(request: PlanRequest):

    try:
        return generate_academic_plan(
            **request.model_dump()
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error
