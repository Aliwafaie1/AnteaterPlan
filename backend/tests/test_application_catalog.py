
from app.domain.catalog import CourseCatalog
from app.domain.degree_catalog import DegreeCatalog
from app.domain.degree_audit import DegreeAudit
from app.domain.degree_planner import DegreePlanner
from app.domain.scheduler import AcademicScheduler


def test_application_degree_plan():

    catalog = CourseCatalog.from_json()

    degrees = DegreeCatalog.from_directory()

    program = degrees.get_program(
        "cs-intelligent-systems"
    )

    assert program is not None

    completed_courses = [
        "ICS 31",
        "ICS 32",
        "ICS 33",
        "ICS 6B",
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
        start_quarter="Fall",
        start_year=2027,
        max_units=16,
        max_quarters=12,
        target_courses=targets,
    )

    assert plan.is_complete

    scheduled = {
        course.code
        for quarter in plan.quarters
        for course in quarter.courses
    }

    assert {
        "ICS 6D",
        "ICS 45C",
        "ICS 46",
        "ICS 51",
        "ICS 53",
        "MATH 2A",
        "MATH 2B",
        "MATH 3A",
        "STATS 67",
        "CS 161",
        "CS 171",
        "CS 175",
        "CS 178",
    }.issubset(scheduled)

    assert "ICS 45J" not in scheduled

    projected_completed = (
        set(completed_courses) | scheduled
    )

    audit = DegreeAudit(program).evaluate(
        sorted(projected_completed)
    )

    assert audit["is_complete"]

    assert audit["progress_percentage"] == 100

    assert audit["total_requirements"] == 10


def test_application_prerequisite_order():

    catalog = CourseCatalog.from_json()

    scheduler = AcademicScheduler(
        catalog.get_all_courses()
    )

    plan = scheduler.generate_plan(
        completed_courses=[],
        max_units=16,
        target_courses=["ICS 53"],
    )

    assert plan.is_complete

    completed = set()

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
    ) >= 33

    required_courses = [
        "ICS 6B",
        "ICS 46",
        "ICS 53",
        "MATH 3A",
        "STATS 67",
        "CS 161",
        "CS 171",
        "CS 175",
        "CS 178",
    ]

    for code in required_courses:

        assert catalog.get_course(code) is not None


def test_intelligent_systems_elective_selection():

    catalog = CourseCatalog.from_json()

    degrees = DegreeCatalog.from_directory()

    program = degrees.get_program(
        "cs-intelligent-systems"
    )

    assert program is not None

    planner = DegreePlanner(
        catalog.get_all_courses()
    )

    targets = planner.select_targets(
        program,
        completed_courses=[],
    )

    elective_requirement = next(
        requirement
        for requirement in program.requirements
        if requirement.id ==
        "intelligent-systems-electives"
    )

    selected_electives = (
        set(targets) &
        set(elective_requirement.courses)
    )

    assert len(selected_electives) >= 3


def test_completed_electives_count_toward_degree():

    degrees = DegreeCatalog.from_directory()

    program = degrees.get_program(
        "cs-intelligent-systems"
    )

    assert program is not None

    audit = DegreeAudit(program).evaluate([
        "CS 162",
        "CS 163",
        "CS 164",
    ])

    requirement = next(
        item
        for item in audit["requirements"]
        if item["id"] ==
        "intelligent-systems-electives"
    )

    assert requirement["is_satisfied"]

    assert requirement["remaining_count"] == 0


def test_intelligent_systems_core_incomplete():

    degrees = DegreeCatalog.from_directory()

    program = degrees.get_program(
        "cs-intelligent-systems"
    )

    assert program is not None

    audit = DegreeAudit(program).evaluate([
        "CS 171",
        "CS 178",
    ])

    requirement = next(
        item
        for item in audit["requirements"]
        if item["id"] ==
        "intelligent-systems-core"
    )

    assert not requirement["is_satisfied"]

    assert requirement["remaining_count"] == 1

    assert "CS 175" in requirement["remaining_options"]
