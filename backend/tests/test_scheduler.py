
import pytest

from app.domain.course import Course
from app.domain.scheduler import AcademicScheduler


def test_basic_schedule():
    courses = [
        Course("A", "Course A", 4),
        Course("B", "Course B", 4)
    ]

    scheduler = AcademicScheduler(courses)
    plan = scheduler.generate_plan([])

    assert plan.is_complete
    assert len(plan.quarters) == 1
    assert plan.total_units == 8


def test_prerequisite_order():
    courses = [
        Course("A", "Course A", 4),
        Course("B", "Course B", 4, ["A"])
    ]

    scheduler = AcademicScheduler(courses)
    plan = scheduler.generate_plan([])

    assert len(plan.quarters) == 2
    assert plan.quarters[0].courses[0].code == "A"
    assert plan.quarters[1].courses[0].code == "B"


def test_completed_courses():
    courses = [
        Course("A", "Course A", 4),
        Course("B", "Course B", 4, ["A"])
    ]

    scheduler = AcademicScheduler(courses)
    plan = scheduler.generate_plan(["A"])

    assert plan.total_units == 4
    assert plan.quarters[0].courses[0].code == "B"


def test_unit_limit():
    courses = [
        Course("A", "Course A", 4),
        Course("B", "Course B", 4),
        Course("C", "Course C", 4)
    ]

    scheduler = AcademicScheduler(courses)
    plan = scheduler.generate_plan([], max_units=8)

    assert len(plan.quarters) == 2

    assert all(
        quarter.total_units <= 8
        for quarter in plan.quarters
    )


def test_quarter_availability():
    courses = [
        Course(
            "A", "Course A", 4,
            offered_quarters=["Spring"]
        )
    ]

    scheduler = AcademicScheduler(courses)
    plan = scheduler.generate_plan([])

    assert plan.quarters[0].courses == []
    assert plan.quarters[1].courses == []
    assert plan.quarters[2].quarter == "Spring"
    assert plan.is_complete


def test_incomplete_plan():
    courses = [
        Course("A", "Course A", 4),
        Course("B", "Course B", 4, ["A"])
    ]

    scheduler = AcademicScheduler(courses)

    plan = scheduler.generate_plan(
        [], max_quarters=1
    )

    assert not plan.is_complete
    assert plan.unscheduled_courses == ["B"]


def test_invalid_unit_limit():
    scheduler = AcademicScheduler([])

    with pytest.raises(ValueError):
        scheduler.generate_plan([], max_units=0)


def test_year_transition():
    courses = [
        Course("A", "Course A", 4),
        Course("B", "Course B", 4, ["A"])
    ]

    scheduler = AcademicScheduler(courses)
    plan = scheduler.generate_plan([], start_year=2027)

    assert plan.quarters[0].quarter == "Fall"
    assert plan.quarters[0].year == 2027
    assert plan.quarters[1].quarter == "Winter"
    assert plan.quarters[1].year == 2028


def test_all_courses_completed():
    courses = [Course("A", "Course A", 4)]

    scheduler = AcademicScheduler(courses)
    plan = scheduler.generate_plan(["A"])

    assert plan.is_complete
    assert plan.quarters == []
    assert plan.total_units == 0


def test_alternative_prerequisite_satisfied():
    course = Course(
        "C", "Course C", 4,
        alternative_prerequisites=[["A", "B"]]
    )

    scheduler = AcademicScheduler([course])
    plan = scheduler.generate_plan(["B"])

    assert plan.is_complete
    assert plan.quarters[0].courses[0].code == "C"

def test_alternative_prerequisite_missing():
    course = Course(
        "C", "Course C", 4,
        alternative_prerequisites=[["A", "B"]]
    )

    scheduler = AcademicScheduler([course])
    plan = scheduler.generate_plan(
        [], max_quarters=3
    )

    assert not plan.is_complete
    assert plan.unscheduled_courses == ["C"]