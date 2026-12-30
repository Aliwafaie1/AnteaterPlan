
from app.domain.catalog import CourseCatalog
from app.domain.resolver import PrerequisiteResolver
from app.domain.scheduler import AcademicScheduler


def test_algorithms_prerequisites():

    catalog = CourseCatalog.from_json()

    resolver = PrerequisiteResolver(
        catalog.get_all_courses()
    )

    resolved = resolver.resolve(
        target_courses=["CS 161"],
        completed_courses=[],
    )

    assert resolved == {
        "ICS 31",
        "ICS 32",
        "ICS 33",
        "ICS 45C",
        "ICS 46",
        "ICS 6B",
        "ICS 6D",
        "MATH 2A",
        "MATH 2B",
        "CS 161",
    }


def test_machine_learning_prerequisites():

    catalog = CourseCatalog.from_json()

    resolver = PrerequisiteResolver(
        catalog.get_all_courses()
    )

    resolved = resolver.resolve(
        target_courses=["CS 178"],
        completed_courses=[],
    )

    assert resolved == {
        "ICS 6B",
        "ICS 6D",
        "MATH 2A",
        "MATH 2B",
        "MATH 3A",
        "STATS 67",
        "CS 178",
    }


def test_ai_project_resolves_both_branches():

    catalog = CourseCatalog.from_json()

    resolver = PrerequisiteResolver(
        catalog.get_all_courses()
    )

    resolved = resolver.resolve(
        target_courses=["CS 175"],
        completed_courses=[],
    )

    assert "CS 171" in resolved

    assert "CS 178" in resolved

    assert "CS 175" in resolved

    assert "ICS 46" in resolved

    assert "STATS 67" in resolved

    assert "MATH 3A" in resolved


def test_ai_project_with_completed_prerequisites():

    catalog = CourseCatalog.from_json()

    resolver = PrerequisiteResolver(
        catalog.get_all_courses()
    )

    resolved = resolver.resolve(
        target_courses=["CS 175"],
        completed_courses=[
            "CS 171",
            "CS 178",
        ],
    )

    assert resolved == {
        "CS 175",
    }


def test_ai_project_schedule():

    catalog = CourseCatalog.from_json()

    scheduler = AcademicScheduler(
        catalog.get_all_courses()
    )

    plan = scheduler.generate_plan(
        completed_courses=[],
        start_quarter="Fall",
        start_year=2027,
        max_units=16,
        max_quarters=12,
        target_courses=["CS 175"],
    )

    assert plan.is_complete

    completed = set()

    for quarter in plan.quarters:

        assert quarter.total_units <= 16

        for course in quarter.courses:

            assert course.prerequisites_satisfied(
                completed
            )

            if course.code == "CS 175":

                assert "CS 171" in completed

                assert "CS 178" in completed

        completed.update(
            course.code
            for course in quarter.courses
        )

    assert "CS 175" in completed


def test_ai_project_insufficient_quarters():

    catalog = CourseCatalog.from_json()

    scheduler = AcademicScheduler(
        catalog.get_all_courses()
    )

    plan = scheduler.generate_plan(
        completed_courses=[],
        max_units=16,
        max_quarters=2,
        target_courses=["CS 175"],
    )

    assert not plan.is_complete

    assert "CS 175" in plan.unscheduled_courses


def test_shared_prerequisites_not_duplicated():

    catalog = CourseCatalog.from_json()

    scheduler = AcademicScheduler(
        catalog.get_all_courses()
    )

    plan = scheduler.generate_plan(
        completed_courses=[],
        max_units=16,
        max_quarters=12,
        target_courses=[
            "CS 161",
            "CS 163",
            "CS 164",
            "CS 175",
        ],
    )

    assert plan.is_complete

    scheduled = [
        course.code
        for quarter in plan.quarters
        for course in quarter.courses
    ]

    assert len(scheduled) == len(set(scheduled))

    assert scheduled.count("ICS 46") == 1

    assert scheduled.count("CS 161") == 1

    assert scheduled.count("MATH 2B") == 1


def test_expanded_computer_science_catalog():

    catalog = CourseCatalog.from_json()

    assert len(
        catalog.get_all_courses()
    ) >= 33

    assert catalog.get_course("CS 161") is not None

    assert catalog.get_course("CS 171") is not None

    assert catalog.get_course("CS 175") is not None

    assert catalog.get_course("CS 178") is not None
