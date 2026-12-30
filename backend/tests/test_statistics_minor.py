
from app.domain.catalog import CourseCatalog
from app.domain.degree_catalog import DegreeCatalog
from app.domain.degree_audit import DegreeAudit
from app.domain.degree_planner import DegreePlanner
from app.domain.resolver import PrerequisiteResolver
from app.domain.scheduler import AcademicScheduler


def get_statistics_minor():

    catalog = DegreeCatalog.from_directory()

    program = catalog.get_program(
        "statistics-minor"
    )

    assert program is not None

    return program


def test_statistics_minor_available():

    program = get_statistics_minor()

    assert program.id == "statistics-minor"

    assert len(program.requirements) == 4


def test_statistics_minor_requires_seven_courses():

    program = get_statistics_minor()

    required_courses = sum(
        requirement.minimum_courses
        for requirement in program.requirements
    )

    assert required_courses == 7


def test_statistics_minor_completed_audit():

    program = get_statistics_minor()

    audit = DegreeAudit(program).evaluate([
        "MATH 3A",
        "STATS 110",
        "STATS 111",
        "STATS 120A",
        "STATS 120B",
        "STATS 120C",
        "ICS 31",
    ])

    assert audit["is_complete"]

    assert audit["progress_percentage"] == 100

    assert audit["satisfied_requirements"] == 4


def test_statistics_minor_missing_elective():

    program = get_statistics_minor()

    audit = DegreeAudit(program).evaluate([
        "MATH 3A",
        "STATS 110",
        "STATS 111",
        "STATS 120A",
        "STATS 120B",
        "STATS 120C",
    ])

    assert not audit["is_complete"]

    assert audit["progress_percentage"] == 75

    elective = next(
        requirement
        for requirement in audit["requirements"]
        if requirement["id"] ==
        "statistics-elective"
    )

    assert elective["remaining_count"] == 1


def test_statistical_methods_prerequisites():

    catalog = CourseCatalog.from_json()

    resolver = PrerequisiteResolver(
        catalog.get_all_courses()
    )

    resolved = resolver.resolve(
        target_courses=["STATS 112"],
        completed_courses=["STATS 67"],
    )

    assert resolved == {
        "STATS 110",
        "STATS 111",
        "STATS 112",
    }


def test_statistics_minor_target_selection():

    catalog = CourseCatalog.from_json()

    program = get_statistics_minor()

    planner = DegreePlanner(
        catalog.get_all_courses()
    )

    targets = planner.select_targets(
        program,
        completed_courses=[
            "ICS 31",
            "MATH 2A",
            "MATH 2B",
            "MATH 2D",
            "MATH 3A",
            "STATS 67",
        ],
    )

    assert set(targets) == {
        "STATS 110",
        "STATS 111",
        "STATS 120A",
        "STATS 120B",
        "STATS 120C",
    }


def test_statistics_minor_schedule():

    catalog = CourseCatalog.from_json()

    program = get_statistics_minor()

    completed_courses = [
        "ICS 31",
        "MATH 2A",
        "MATH 2B",
        "MATH 2D",
        "MATH 3A",
        "STATS 67",
    ]

    planner = DegreePlanner(
        catalog.get_all_courses()
    )

    targets = planner.select_targets(
        program,
        completed_courses,
    )

    scheduler = AcademicScheduler(
        catalog.get_all_courses()
    )

    plan = scheduler.generate_plan(
        completed_courses=completed_courses,
        target_courses=targets,
        start_quarter="Fall",
        start_year=2027,
        max_units=16,
        max_quarters=12,
    )

    assert plan.is_complete

    assert plan.total_units == 20

    assert len(plan.quarters) == 3

    completed = set(completed_courses)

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

    audit = DegreeAudit(program).evaluate(
        sorted(completed)
    )

    assert audit["is_complete"]


def test_statistics_minor_normalized_course_codes():

    program = get_statistics_minor()

    audit = DegreeAudit(program).evaluate([
        "math3a",
        "stats110",
        "stats111",
        "statistics120a",
        "stats120b",
        "stats120c",
        "I&C SCI 31",
    ])

    assert audit["is_complete"]


def test_statistics_minor_insufficient_quarters():

    catalog = CourseCatalog.from_json()

    program = get_statistics_minor()

    completed_courses = [
        "ICS 31",
        "MATH 2A",
        "MATH 2B",
        "MATH 2D",
        "MATH 3A",
        "STATS 67",
    ]

    planner = DegreePlanner(
        catalog.get_all_courses()
    )

    targets = planner.select_targets(
        program,
        completed_courses,
    )

    scheduler = AcademicScheduler(
        catalog.get_all_courses()
    )

    plan = scheduler.generate_plan(
        completed_courses=completed_courses,
        target_courses=targets,
        max_quarters=2,
        max_units=16,
    )

    assert not plan.is_complete

    assert "STATS 120C" in (
        plan.unscheduled_courses
    )
