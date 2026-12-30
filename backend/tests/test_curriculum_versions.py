
from app.domain.catalog import CourseCatalog
from app.domain.degree_catalog import DegreeCatalog
from app.domain.degree_audit import DegreeAudit
from app.domain.degree_planner import DegreePlanner
from app.domain.scheduler import AcademicScheduler


def test_both_curriculum_versions_available():

    catalog = DegreeCatalog.from_directory()

    legacy = catalog.get_program(
        "cs-intelligent-systems"
    )

    current = catalog.get_program(
        "cs-2026"
    )

    assert legacy is not None

    assert current is not None

    assert legacy.id != current.id

    assert legacy.catalog_year != current.catalog_year


def test_curriculum_requirement_counts():

    catalog = DegreeCatalog.from_directory()

    legacy = catalog.get_program(
        "cs-intelligent-systems"
    )

    current = catalog.get_program(
        "cs-2026"
    )

    assert len(legacy.requirements) == 10

    assert len(current.requirements) == 12


def test_curricula_generate_different_targets():

    courses = CourseCatalog.from_json()

    degrees = DegreeCatalog.from_directory()

    planner = DegreePlanner(
        courses.get_all_courses()
    )

    legacy = degrees.get_program(
        "cs-intelligent-systems"
    )

    current = degrees.get_program(
        "cs-2026"
    )

    legacy_targets = planner.select_targets(
        legacy,
        completed_courses=[],
    )

    current_targets = planner.select_targets(
        current,
        completed_courses=[],
    )

    assert set(legacy_targets) != set(current_targets)

    assert "CS 175" in legacy_targets

    assert "CS 175" not in current_targets

    assert "CS 152" in current_targets

    assert "CS 116" in current_targets


def test_revised_curriculum_schedule():

    courses = CourseCatalog.from_json()

    degrees = DegreeCatalog.from_directory()

    program = degrees.get_program(
        "cs-2026"
    )

    completed_courses = [
        "ICS 31",
        "ICS 32",
        "ICS 33",
        "ICS 6B",
        "MATH 2A",
        "MATH 2B",
    ]

    planner = DegreePlanner(
        courses.get_all_courses()
    )

    targets = planner.select_targets(
        program,
        completed_courses,
    )

    scheduler = AcademicScheduler(
        courses.get_all_courses()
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

    assert audit["progress_percentage"] == 100


def test_flexible_core_requires_distinct_areas():

    degrees = DegreeCatalog.from_directory()

    program = degrees.get_program(
        "cs-2026"
    )

    audit = DegreeAudit(program).evaluate([
        "CS 162",
        "CS 163",
        "CS 164",
        "CS 167",
    ])

    flexible_requirements = [
        requirement
        for requirement in audit["requirements"]
        if requirement["id"].startswith("flex-")
    ]

    satisfied = [
        requirement
        for requirement in flexible_requirements
        if requirement["is_satisfied"]
    ]

    assert len(flexible_requirements) == 4

    assert len(satisfied) == 1

    assert satisfied[0]["id"] == "flex-algorithms"


def test_all_modeled_flexible_areas_satisfied():

    degrees = DegreeCatalog.from_directory()

    program = degrees.get_program(
        "cs-2026"
    )

    audit = DegreeAudit(program).evaluate([
        "CS 116",
        "CS 152",
        "CS 162",
        "CS 178",
    ])

    flexible_requirements = [
        requirement
        for requirement in audit["requirements"]
        if requirement["id"].startswith("flex-")
    ]

    assert len(flexible_requirements) == 4

    assert all(
        requirement["is_satisfied"]
        for requirement in flexible_requirements
    )
