
from app.domain.catalog import CourseCatalog
from app.domain.degree import DegreeProgram
from app.domain.degree_audit import DegreeAudit
from app.domain.degree_planner import DegreePlanner

from app.services.planning import generate_academic_plan


catalog = CourseCatalog.from_json()


def generate_degree_plan(
    program: DegreeProgram,
    completed_courses: list[str],
    start_quarter: str = "Fall",
    start_year: int = 2027,
    max_units: int = 16,
    max_quarters: int = 12,
) -> dict:

    degree_planner = DegreePlanner(
        catalog.get_all_courses()
    )

    target_courses = degree_planner.select_targets(
        program,
        completed_courses,
    )

    plan = generate_academic_plan(
        completed_courses=completed_courses,
        start_quarter=start_quarter,
        start_year=start_year,
        max_units=max_units,
        max_quarters=max_quarters,
        target_courses=target_courses,
    )

    scheduled_courses = [
        course["code"]
        for quarter in plan["quarters"]
        for course in quarter["courses"]
    ]

    projected_completed = sorted(
        set(completed_courses) |
        set(scheduled_courses)
    )

    audit = DegreeAudit(program)

    return {
        "program_id": program.id,
        "target_courses": target_courses,
        "current_audit": audit.evaluate(
            completed_courses
        ),
        "projected_audit": audit.evaluate(
            projected_completed
        ),
        "plan": plan,
    }
