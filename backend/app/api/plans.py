
from dataclasses import asdict

from fastapi import APIRouter, HTTPException

from app.api.schemas import PlanRequest, PlanResponse
from app.domain.catalog import CourseCatalog
from app.domain.scheduler import AcademicScheduler


router = APIRouter(
    prefix="/plans",
    tags=["Academic Plans"]
)

catalog = CourseCatalog.from_json()


@router.post("/generate", response_model=PlanResponse)
def generate_plan(request: PlanRequest):

    scheduler = AcademicScheduler(
        catalog.get_all_courses()
    )

    try:
        plan = scheduler.generate_plan(
            completed_courses=request.completed_courses,
            start_quarter=request.start_quarter,
            start_year=request.start_year,
            max_units=request.max_units,
            max_quarters=request.max_quarters
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error

    return {
        "quarters": [
            {
                "quarter": quarter.quarter,
                "year": quarter.year,
                "courses": [
                    asdict(course)
                    for course in quarter.courses
                ],
                "total_units": quarter.total_units
            }
            for quarter in plan.quarters
        ],
        "unscheduled_courses": plan.unscheduled_courses,
        "total_units": plan.total_units,
        "is_complete": plan.is_complete
    }
