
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
