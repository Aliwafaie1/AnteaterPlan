
from app.domain.catalog import CourseCatalog
from app.domain.degree_catalog import DegreeCatalog
from app.domain.degree_planner import DegreePlanner
from app.domain.degree_audit import DegreeAudit
from app.domain.scheduler import AcademicScheduler


def test_application_degree_plan():

    catalog = CourseCatalog.from_json()

    degrees = DegreeCatalog.from_directory()

    program = degrees.get_program(
        "cs-intelligent-systems"
    )

    assert program is not None

    completed = [
        "ICS 31",
        "ICS 32",
        "ICS 33",
        "ICS 6B",
    ]

    courses = catalog.get_all_courses()

    planner = DegreePlanner(courses)

    targets = planner.select_targets(
        program,
        completed,
    )

    scheduler = AcademicScheduler(courses)

    plan = scheduler.generate_plan(
        completed_courses=completed,
        target_courses=targets,
        max_units=16,
    )

    assert plan.is_complete

    scheduled = [
        course.code
        for quarter in plan.quarters
        for course in quarter.courses
    ]

    assert set(scheduled) == {
        "ICS 6D",
        "ICS 45C",
        "ICS 46",
        "ICS 51",
        "ICS 53",
    }

    assert plan.total_units == 24

    assert "ICS 45J" not in scheduled

    projected = DegreeAudit(program).evaluate(
        completed + scheduled
    )

    assert projected["is_complete"]


def test_application_prerequisite_order():

    catalog = CourseCatalog.from_json()

    scheduler = AcademicScheduler(
        catalog.get_all_courses()
    )

    plan = scheduler.generate_plan(
        completed_courses=[],
        target_courses=["ICS 53"],
        max_units=16,
    )

    assert plan.is_complete

    completed: set[str] = set()

    for quarter in plan.quarters:

        assert quarter.total_units <= 16

        for course in quarter.courses:

            assert course.prerequisites_satisfied(
                completed
            )

        completed.update(
            course.code
            for course in quarter.courses
        )

    assert "ICS 53" in completed


def test_application_catalog_expanded():

    catalog = CourseCatalog.from_json()

    assert len(
        catalog.get_all_courses()
    ) >= 10

    assert catalog.get_course(
        "ICS 6B"
    ) is not None

    assert catalog.get_course(
        "ICS 46"
    ) is not None

    assert catalog.get_course(
        "ICS 53"
    ) is not None
