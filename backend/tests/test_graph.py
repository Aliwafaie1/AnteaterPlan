import pytest
from app.domain.graph import PrerequisiteGraph


def test_add_course():
    graph = PrerequisiteGraph()
    graph.add_course("ICS 31")

    assert graph.get_courses() == ["ICS 31"]


def test_add_prerequisite():
    graph = PrerequisiteGraph()
    graph.add_prerequisite("ICS 31", "ICS 32")

    assert graph.get_dependents("ICS 31") == ["ICS 32"]


def test_multiple_dependents():
    graph = PrerequisiteGraph()

    graph.add_prerequisite("ICS 32", "ICS 33")
    graph.add_prerequisite("ICS 32", "ICS 45C")

    assert graph.get_dependents("ICS 32") == [
        "ICS 33", "ICS 45C"
    ]


def test_duplicate_prerequisite():
    graph = PrerequisiteGraph()

    graph.add_prerequisite("ICS 31", "ICS 32")
    graph.add_prerequisite("ICS 31", "ICS 32")

    assert graph.get_dependents("ICS 31") == ["ICS 32"]


def test_unknown_course():
    graph = PrerequisiteGraph()

    assert graph.get_dependents("UNKNOWN") == []


def test_calculate_in_degrees():
    graph = PrerequisiteGraph()

    graph.add_prerequisite("A", "C")
    graph.add_prerequisite("B", "C")

    assert graph.calculate_in_degrees() == {
        "A": 0,
        "B": 0,
        "C": 2
    }


def test_topological_sort_linear():
    graph = PrerequisiteGraph()

    graph.add_prerequisite("A", "B")
    graph.add_prerequisite("B", "C")

    assert graph.topological_sort() == ["A", "B", "C"]


def test_topological_sort_multiple_dependencies():
    graph = PrerequisiteGraph()

    graph.add_prerequisite("A", "C")
    graph.add_prerequisite("B", "C")

    result = graph.topological_sort()

    assert result.index("A") < result.index("C")
    assert result.index("B") < result.index("C")


def test_circular_dependency():
    graph = PrerequisiteGraph()

    graph.add_prerequisite("A", "B")
    graph.add_prerequisite("B", "C")
    graph.add_prerequisite("C", "A")

    with pytest.raises(ValueError, match="Circular"):
        graph.topological_sort()


def test_empty_graph():
    graph = PrerequisiteGraph()

    assert graph.topological_sort() == []


def test_independent_courses():
    graph = PrerequisiteGraph()

    graph.add_course("A")
    graph.add_course("B")
    graph.add_course("C")

    assert set(graph.topological_sort()) == {"A", "B", "C"}


def test_self_dependency():
    graph = PrerequisiteGraph()

    graph.add_prerequisite("A", "A")

    with pytest.raises(ValueError):
        graph.topological_sort()


def test_sort_does_not_modify_graph():
    graph = PrerequisiteGraph()

    graph.add_prerequisite("A", "B")

    first_result = graph.topological_sort()
    second_result = graph.topological_sort()

    assert first_result == second_result
    assert graph.get_dependents("A") == ["B"]
