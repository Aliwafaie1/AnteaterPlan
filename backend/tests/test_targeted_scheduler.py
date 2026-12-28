
import pytest

from app.domain.course import Course
from app.domain.scheduler import AcademicScheduler


def make_scheduler():

    return AcademicScheduler([
        Course("A", "Course A", 4),
        Course("B", "Course B", 4, ["A"]),
        Course("C", "Course C", 4, ["B"]),
        Course("D", "Unrelated Course", 4),
    ])


def scheduled_codes(plan):

    return [
        course.code
        for quarter in plan.quarters
        for course in quarter.courses
    ]


def test_targeted_schedule():

    scheduler = make_scheduler()

    plan = scheduler.generate_plan(
        completed_courses=[],
        target_courses=["C"],
    )

    assert scheduled_codes(plan) == [
        "A", "B", "C"
    ]

    assert plan.is_complete


def test_completed_prerequisites():

    scheduler = make_scheduler()

    plan = scheduler.generate_plan(
        completed_courses=["A"],
        target_courses=["C"],
    )

    assert scheduled_codes(plan) == [
        "B", "C"
    ]


def test_unrelated_courses_excluded():

    scheduler = make_scheduler()

    plan = scheduler.generate_plan(
        completed_courses=[],
        target_courses=["C"],
    )

    assert "D" not in scheduled_codes(plan)


def test_targeted_unit_limit():

    scheduler = make_scheduler()

    plan = scheduler.generate_plan(
        completed_courses=[],
        target_courses=["C", "D"],
        max_units=4,
    )

    assert all(
        quarter.total_units <= 4
        for quarter in plan.quarters
    )


def test_targeted_quarter_limit():

    scheduler = make_scheduler()

    plan = scheduler.generate_plan(
        completed_courses=[],
        target_courses=["C"],
        max_quarters=1,
    )

    assert not plan.is_complete

    assert set(plan.unscheduled_courses) == {
        "B", "C"
    }


def test_empty_target_list():

    scheduler = make_scheduler()

    plan = scheduler.generate_plan(
        completed_courses=[],
        target_courses=[],
    )

    assert plan.quarters == []
    assert plan.is_complete


def test_unknown_target():

    scheduler = make_scheduler()

    with pytest.raises(ValueError):

        scheduler.generate_plan(
            completed_courses=[],
            target_courses=["UNKNOWN"],
        )


def test_legacy_scheduling():

    scheduler = make_scheduler()

    plan = scheduler.generate_plan(
        completed_courses=[]
    )

    assert set(scheduled_codes(plan)) == {
        "A", "B", "C", "D"
    }


def test_alternative_prerequisite_scheduling():

    scheduler = AcademicScheduler([
        Course("A", "Course A", 4),
        Course("B", "Course B", 4),
        Course(
            "C",
            "Course C",
            4,
            alternative_prerequisites=[["A", "B"]],
        ),
    ])

    plan = scheduler.generate_plan(
        completed_courses=[],
        target_courses=["C"],
    )

    assert scheduled_codes(plan) == ["A", "C"]
    assert len(plan.quarters) == 2


def test_unrelated_cycle_does_not_block_target():

    scheduler = AcademicScheduler([
        Course("A", "Course A", 4),
        Course("B", "Course B", 4, ["C"]),
        Course("C", "Course C", 4, ["B"]),
    ])

    plan = scheduler.generate_plan(
        completed_courses=[],
        target_courses=["A"],
    )

    assert scheduled_codes(plan) == ["A"]
    assert plan.is_complete
