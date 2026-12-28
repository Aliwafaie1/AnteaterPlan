
import pytest

from app.domain.course import Course

from app.domain.degree import (
    DegreeProgram,
    DegreeRequirement,
)

from app.domain.degree_planner import DegreePlanner


def make_program(courses, minimum):

    return DegreeProgram(
        id="test-degree",
        name="Test Degree",
        specialization="Test",
        catalog_year="2026-2027",
        requirements=[
            DegreeRequirement(
                id="requirement",
                name="Test Requirement",
                courses=courses,
                minimum_courses=minimum,
            )
        ],
    )


def make_planner():

    return DegreePlanner([
        Course("A", "Course A", 4),
        Course("B", "Course B", 4, ["A"]),
        Course("C", "Course C", 4),
        Course("D", "Course D", 4, ["B"]),
    ])


def test_required_courses():

    planner = make_planner()

    program = make_program(["A", "C"], 2)

    assert planner.select_targets(
        program, []
    ) == ["A", "C"]


def test_completed_courses_excluded():

    planner = make_planner()

    program = make_program(["A", "C"], 2)

    assert planner.select_targets(
        program, ["A"]
    ) == ["C"]


def test_completed_degree():

    planner = make_planner()

    program = make_program(["A", "C"], 2)

    assert planner.select_targets(
        program, ["A", "C"]
    ) == []


def test_elective_selection():

    planner = make_planner()

    program = make_program(["C", "D"], 1)

    assert planner.select_targets(
        program, []
    ) == ["C"]


def test_multiple_electives():

    planner = make_planner()

    program = make_program(["A", "C", "D"], 2)

    assert planner.select_targets(
        program, []
    ) == ["A", "C"]


def test_prerequisite_resolution():

    planner = make_planner()

    program = make_program(["D"], 1)

    assert planner.select_targets(
        program, []
    ) == ["A", "B", "D"]


def test_completed_prerequisites():

    planner = make_planner()

    program = make_program(["D"], 1)

    assert planner.select_targets(
        program, ["A", "B"]
    ) == ["D"]


def test_unavailable_elective_avoided():

    planner = make_planner()

    program = make_program(
        ["UNKNOWN", "C"], 1
    )

    assert planner.select_targets(
        program, []
    ) == ["C"]


def test_unresolvable_requirement():

    planner = make_planner()

    program = make_program(["UNKNOWN"], 1)

    with pytest.raises(
        ValueError,
        match="Unable to satisfy requirement",
    ):

        planner.select_targets(program, [])


def test_deterministic_selection():

    planner = make_planner()

    program = make_program(["C", "A"], 1)

    assert planner.select_targets(
        program, []
    ) == ["A"]


def test_prerequisite_satisfies_another_group():

    planner = make_planner()

    program = DegreeProgram(
        id="test-degree",
        name="Test Degree",
        specialization="Test",
        catalog_year="2026-2027",
        requirements=[
            DegreeRequirement(
                id="advanced",
                name="Advanced Course",
                courses=["B"],
                minimum_courses=1,
            ),
            DegreeRequirement(
                id="foundation",
                name="Foundation",
                courses=["A"],
                minimum_courses=1,
            ),
        ],
    )

    assert planner.select_targets(
        program, []
    ) == ["A", "B"]


def test_empty_program():

    planner = make_planner()

    program = DegreeProgram(
        id="empty",
        name="Empty Degree",
        specialization="None",
        catalog_year="2026-2027",
    )

    with pytest.raises(ValueError):

        planner.select_targets(program, [])
