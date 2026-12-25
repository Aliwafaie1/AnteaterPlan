
from dataclasses import asdict

from fastapi import APIRouter, HTTPException

from app.api.schemas import CourseResponse
from app.domain.catalog import CourseCatalog


router = APIRouter(
    prefix="/courses",
    tags=["Courses"]
)

catalog = CourseCatalog.from_json()


@router.get("", response_model=list[CourseResponse])
def get_courses(q: str | None = None):

    if q:
        courses = catalog.search(q)
    else:
        courses = catalog.get_all_courses()

    return [asdict(course) for course in courses]


@router.get("/{code}", response_model=CourseResponse)
def get_course(code: str):

    course = catalog.get_course(
        code.strip().upper()
    )

    if course is None:
        raise HTTPException(
            status_code=404,
            detail=f"Course {code} not found."
        )

    return asdict(course)
