
from app.domain.catalog import CourseCatalog
from app.domain.resolver import PrerequisiteResolver
from app.domain.scheduler import AcademicScheduler

def test_mathematics_prerequisite_resolution():

    catalog = CourseCatalog.from_json()

    resolver = PrerequisiteResolver(
        catalog.get_all_courses()
    )

    result = resolver.resolve(
        target_courses=["MATH 2D"],
        completed_courses=[],
    )

    assert result == {
        "MATH 2A",
        "MATH 2B",
        "MATH 2D",
    }

def test_statistics_cross_department_resolution():

    catalog = CourseCatalog.from_json()

    resolver = PrerequisiteResolver(
        catalog.get_all_courses()
    )

    result = resolver.resolve(
        target_courses=["STATS 120C"],
        completed_courses=[],
    )

    assert result == {
        "MATH 2A",
        "MATH 2B",
        "MATH 2D",
        "MATH 3A",
        "STATS 120A",
        "STATS 120B",
        "STATS 120C",
    }

def test_completed_mathematics_courses():

    catalog = CourseCatalog.from_json()

    resolver = PrerequisiteResolver(
        catalog.get_all_courses()
    )

    result = resolver.resolve(
        target_courses=["STATS 120C"],
        completed_courses=[
            "MATH 2A",
            "MATH 2B",
            "MATH 2D",
            "MATH 3A",
        ],
    )

    assert result == {
        "STATS 120A",
        "STATS 120B",
        "STATS 120C",
    }

def test_cross_department_schedule():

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
        target_courses=["STATS 120C"],
    )

    assert plan.is_complete

    assert plan.total_units == 28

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

    assert "STATS 120C" in completed

    assert "MATH 3A" in completed

    assert "ICS 31" not in completed

def test_bayesian_statistics_pathway():

    catalog = CourseCatalog.from_json()

    scheduler = AcademicScheduler(
        catalog.get_all_courses()
    )

    plan = scheduler.generate_plan(
        completed_courses=[
            "MATH 2A",
            "MATH 2B",
            "MATH 2D",
            "MATH 3A",
        ],
        start_quarter="Fall",
        start_year=2027,
        max_units=16,
        max_quarters=12,
        target_courses=["STATS 115"],
    )

    assert plan.is_complete

    assert plan.total_units == 16

    scheduled = [
        course.code
        for quarter in plan.quarters
        for course in quarter.courses
    ]

    assert scheduled == [
        "STATS 120A",
        "STATS 120B",
        "STATS 120C",
        "STATS 115",
    ]

def test_statistics_insufficient_quarters():

    catalog = CourseCatalog.from_json()

    scheduler = AcademicScheduler(
        catalog.get_all_courses()
    )

    plan = scheduler.generate_plan(
        completed_courses=[],
        start_quarter="Fall",
        start_year=2027,
        max_units=16,
        max_quarters=2,
        target_courses=["STATS 120C"],
    )

    assert not plan.is_complete

    assert "STATS 120C" in plan.unscheduled_courses

def test_expanded_catalog_size():

    catalog = CourseCatalog.from_json()

    assert len(
        catalog.get_all_courses()
    ) >= 20

    assert catalog.get_course(
        "MATH 3A"
    ) is not None

    assert catalog.get_course(
        "STATS 120C"
    ) is not None