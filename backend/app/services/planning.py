
from dataclasses import asdict

from app.domain.catalog import CourseCatalog
from app.domain.scheduler import AcademicScheduler


catalog = CourseCatalog.from_json()


def generate_academic_plan(
    completed_courses: list[str],
    start_quarter: str = "Fall",
    start_year: int = 2027,
    max_units: int = 16,
    max_quarters: int = 12,
    target_courses: list[str] | None = None,
    program_id: str | None = None,
) -> dict:

    scheduler = AcademicScheduler(
        catalog.get_all_courses()
    )

    plan = scheduler.generate_plan(
        completed_courses=completed_courses,
        start_quarter=start_quarter,
        start_year=start_year,
        max_units=max_units,
        max_quarters=max_quarters,
        target_courses=target_courses,
    )

    return {
        "quarters": [
            {
                "quarter": quarter.quarter,
                "year": quarter.year,
                "courses": [
                    asdict(course)
                    for course in quarter.courses
                ],
                "total_units": quarter.total_units,
            }
            for quarter in plan.quarters
        ],
        "unscheduled_courses": plan.unscheduled_courses,
        "total_units": plan.total_units,
        "is_complete": plan.is_complete,
    }
