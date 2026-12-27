
from app.domain.degree import (
    DegreeProgram,
    DegreeRequirement,
)

from app.domain.degree_audit import DegreeAudit


def make_program():

    return DegreeProgram(
        id="test-program",
        name="Test Computer Science Program",
        specialization="Test Specialization",
        catalog_year="2026-2027",
        requirements=[
            DegreeRequirement(
                id="programming",
                name="Programming",
                courses=["ICS 31", "ICS 32", "ICS 33"],
                minimum_courses=3,
            ),
            DegreeRequirement(
                id="electives",
                name="Electives",
                courses=["COURSE A", "COURSE B", "COURSE C"],
                minimum_courses=2,
            ),
        ],
    )


def test_empty_completed_courses():

    result = DegreeAudit(make_program()).evaluate([])

    assert result["progress_percentage"] == 0
    assert result["satisfied_requirements"] == 0
    assert not result["is_complete"]


def test_partial_degree_completion():

    result = DegreeAudit(make_program()).evaluate(
        ["ICS 31", "ICS 32", "ICS 33"]
    )

    assert result["progress_percentage"] == 50
    assert result["satisfied_requirements"] == 1
    assert not result["is_complete"]


def test_full_degree_completion():

    result = DegreeAudit(make_program()).evaluate([
        "ICS 31",
        "ICS 32",
        "ICS 33",
        "COURSE A",
        "COURSE B",
    ])

    assert result["progress_percentage"] == 100
    assert result["is_complete"]


def test_remaining_courses():

    result = DegreeAudit(make_program()).evaluate(
        ["ICS 31"]
    )

    programming = result["requirements"][0]

    assert programming["remaining_count"] == 2

    assert programming["remaining_options"] == [
        "ICS 32",
        "ICS 33",
    ]


def test_duplicate_completed_courses():

    result = DegreeAudit(make_program()).evaluate(
        ["ICS 31", "ICS 31", "ICS 31"]
    )

    programming = result["requirements"][0]

    assert programming["completed_courses"] == [
        "ICS 31"
    ]

    assert programming["remaining_count"] == 2


def test_unrelated_courses():

    result = DegreeAudit(make_program()).evaluate(
        ["UNRELATED COURSE"]
    )

    assert result["progress_percentage"] == 0


def test_program_metadata():

    result = DegreeAudit(make_program()).evaluate([])

    assert result["program_id"] == "test-program"
    assert result["catalog_year"] == "2026-2027"
    assert result["total_requirements"] == 2


def test_empty_program():

    program = DegreeProgram(
        id="empty",
        name="Empty Program",
        specialization="None",
        catalog_year="2026-2027",
    )

    result = DegreeAudit(program).evaluate([])

    assert result["progress_percentage"] == 0
    assert not result["is_complete"]
