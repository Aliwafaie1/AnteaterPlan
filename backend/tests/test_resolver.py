
import pytest

from app.domain.course import Course
from app.domain.resolver import PrerequisiteResolver


def make_course(
    code,
    prerequisites=None,
    alternatives=None,
):

    return Course(
        code=code,
        title=code,
        units=4,
        prerequisites=prerequisites or [],
        alternative_prerequisites=alternatives or [],
    )


def test_single_course():

    resolver = PrerequisiteResolver([
        make_course("A"),
    ])

    assert resolver.resolve(["A"], []) == {"A"}


def test_direct_prerequisite():

    resolver = PrerequisiteResolver([
        make_course("A"),
        make_course("B", ["A"]),
    ])

    assert resolver.resolve(["B"], []) == {
        "A", "B"
    }


def test_recursive_prerequisites():

    resolver = PrerequisiteResolver([
        make_course("A"),
        make_course("B", ["A"]),
        make_course("C", ["B"]),
    ])

    assert resolver.resolve(["C"], []) == {
        "A", "B", "C"
    }


def test_completed_prerequisite():

    resolver = PrerequisiteResolver([
        make_course("A"),
        make_course("B", ["A"]),
    ])

    assert resolver.resolve(
        ["B"], ["A"]
    ) == {"B"}


def test_completed_target():

    resolver = PrerequisiteResolver([
        make_course("A"),
    ])

    assert resolver.resolve(
        ["A"], ["A"]
    ) == set()


def test_unrelated_course_excluded():

    resolver = PrerequisiteResolver([
        make_course("A"),
        make_course("B", ["A"]),
        make_course("C"),
    ])

    assert resolver.resolve(
        ["B"], []
    ) == {"A", "B"}


def test_shared_dependencies():

    resolver = PrerequisiteResolver([
        make_course("A"),
        make_course("B", ["A"]),
        make_course("C", ["A"]),
    ])

    assert resolver.resolve(
        ["B", "C"], []
    ) == {"A", "B", "C"}


def test_completed_alternative():

    resolver = PrerequisiteResolver([
        make_course("A"),
        make_course("B"),
        make_course(
            "C",
            alternatives=[["A", "B"]],
        ),
    ])

    assert resolver.resolve(
        ["C"], ["B"]
    ) == {"C"}


def test_cheapest_alternative():

    resolver = PrerequisiteResolver([
        make_course("A"),
        make_course("B", ["A"]),
        make_course("C"),
        make_course(
            "D",
            alternatives=[["B", "C"]],
        ),
    ])

    assert resolver.resolve(
        ["D"], []
    ) == {"C", "D"}


def test_missing_alternative():

    resolver = PrerequisiteResolver([
        make_course("A"),
        make_course(
            "B",
            alternatives=[["A", "UNKNOWN"]],
        ),
    ])

    assert resolver.resolve(
        ["B"], []
    ) == {"A", "B"}


def test_all_alternatives_unavailable():

    resolver = PrerequisiteResolver([
        make_course(
            "A",
            alternatives=[["B", "C"]],
        ),
    ])

    with pytest.raises(
        ValueError,
        match="No resolvable prerequisite option",
    ):

        resolver.resolve(["A"], [])


def test_unknown_target():

    resolver = PrerequisiteResolver([])

    with pytest.raises(
        ValueError,
        match="Course not found",
    ):

        resolver.resolve(["UNKNOWN"], [])


def test_circular_dependency():

    resolver = PrerequisiteResolver([
        make_course("A", ["B"]),
        make_course("B", ["A"]),
    ])

    with pytest.raises(
        ValueError,
        match="Circular prerequisite dependency",
    ):

        resolver.resolve(["A"], [])


def test_circular_alternative_avoided():

    resolver = PrerequisiteResolver([
        make_course(
            "A",
            alternatives=[["B", "C"]],
        ),
        make_course("B", ["A"]),
        make_course("C"),
    ])

    assert resolver.resolve(
        ["A"], []
    ) == {"A", "C"}


def test_empty_targets():

    resolver = PrerequisiteResolver([
        make_course("A"),
    ])

    assert resolver.resolve([], []) == set()


def test_external_completed_prerequisite():

    resolver = PrerequisiteResolver([
        make_course("A", ["EXTERNAL"]),
    ])

    assert resolver.resolve(
        ["A"], ["EXTERNAL"]
    ) == {"A"}


def test_deterministic_alternative_selection():

    resolver = PrerequisiteResolver([
        make_course("A"),
        make_course("B"),
        make_course(
            "C",
            alternatives=[["B", "A"]],
        ),
    ])

    assert resolver.resolve(
        ["C"], []
    ) == {"A", "C"}
