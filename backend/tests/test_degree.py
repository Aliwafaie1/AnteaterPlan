
import pytest

from app.domain.degree import (
    DegreeRequirement,
    DegreeProgram,
)


def make_requirement(minimum=3):

    return DegreeRequirement(
        id="programming",
        name="Programming Sequence",
        courses=["ICS 31", "ICS 32", "ICS 33"],
        minimum_courses=minimum,
    )


def test_required_sequence_complete():

    requirement = make_requirement()

    assert requirement.is_satisfied(
        {"ICS 31", "ICS 32", "ICS 33"}
    )


def test_required_sequence_incomplete():

    requirement = make_requirement()

    assert not requirement.is_satisfied(
        {"ICS 31", "ICS 32"}
    )


def test_elective_requirement():

    requirement = make_requirement(minimum=2)

    assert requirement.is_satisfied(
        {"ICS 31", "ICS 33"}
    )


def test_remaining_count():

    requirement = make_requirement()

    assert requirement.remaining_count(
        {"ICS 31"}
    ) == 2


def test_remaining_count_never_negative():

    requirement = make_requirement(minimum=1)

    assert requirement.remaining_count(
        {"ICS 31", "ICS 32", "ICS 33"}
    ) == 0


def test_unrelated_courses_not_counted():

    requirement = make_requirement()

    assert requirement.completed_count(
        {"ICS 31", "MATH 2A"}
    ) == 1


def test_invalid_minimum():

    with pytest.raises(ValueError):
        make_requirement(minimum=4)


def test_zero_minimum():

    with pytest.raises(ValueError):
        make_requirement(minimum=0)


def test_duplicate_courses():

    with pytest.raises(ValueError):

        DegreeRequirement(
            id="invalid",
            name="Invalid Requirement",
            courses=["ICS 31", "ICS 31"],
            minimum_courses=2,
        )


def test_empty_requirement():

    with pytest.raises(ValueError):

        DegreeRequirement(
            id="empty",
            name="Empty Requirement",
            courses=[],
            minimum_courses=1,
        )


def test_degree_complete():

    degree = DegreeProgram(
        id="cs",
        name="Computer Science",
        specialization="Intelligent Systems",
        catalog_year="2026-2027",
        requirements=[make_requirement()],
    )

    assert degree.is_complete(
        {"ICS 31", "ICS 32", "ICS 33"}
    )


def test_degree_incomplete():

    degree = DegreeProgram(
        id="cs",
        name="Computer Science",
        specialization="Intelligent Systems",
        catalog_year="2026-2027",
        requirements=[make_requirement()],
    )

    assert not degree.is_complete(
        {"ICS 31"}
    )


def test_empty_degree_not_complete():

    degree = DegreeProgram(
        id="empty",
        name="Empty Program",
        specialization="None",
        catalog_year="2026-2027",
    )

    assert not degree.is_complete(set())
