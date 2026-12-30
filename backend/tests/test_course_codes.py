
import pytest

from app.domain.course_codes import (
    normalize_course_code,
    normalize_course_codes,
)

from app.domain.catalog import CourseCatalog
from app.domain.degree_catalog import DegreeCatalog
from app.domain.degree_audit import DegreeAudit
from app.domain.degree_planner import DegreePlanner
from app.domain.resolver import PrerequisiteResolver
from app.domain.scheduler import AcademicScheduler


@pytest.mark.parametrize(
    "raw, expected",
    [
        ("COMPSCI 178", "CS 178"),
        ("cs178", "CS 178"),
        ("CS 178", "CS 178"),
        ("computer science 171", "CS 171"),
        ("I&C SCI 46", "ICS 46"),
        ("ics46", "ICS 46"),
        ("ics h32", "ICS H32"),
        ("math2b", "MATH 2B"),
        ("  math 3a  ", "MATH 3A"),
        ("statistics67", "STATS 67"),
        ("stats120a", "STATS 120A"),
        ("IN4MATX 43", "IN4MATX 43"),
        ("informatics 43", "IN4MATX 43"),
        ("eecs40", "EECS 40"),
        ("swe122", "SWE 122"),
        ("A", "A"),
        ("", ""),
    ],
)
def test_normalize_course_code(raw, expected):

    assert normalize_course_code(raw) == expected


def test_duplicate_course_codes_removed():

    result = normalize_course_codes([
        "COMPSCI 178",
        "cs178",
        "CS 178",
        "math2b",
        "MATH 2B",
        "",
        "   ",
    ])

    assert result == [
        "CS 178",
        "MATH 2B",
    ]


def test_catalog_alias_lookup():

    catalog = CourseCatalog.from_json()

    course = catalog.get_course(
        "COMPSCI178"
    )

    assert course is not None

    assert course.code == "CS 178"


def test_catalog_compact_search():

    catalog = CourseCatalog.from_json()

    results = catalog.search(
        "ics46"
    )

    assert any(
        course.code == "ICS 46"
        for course in results
    )


def test_catalog_department_alias_search():

    catalog = CourseCatalog.from_json()

    results = catalog.search(
        "COMPSCI 178"
    )

    assert any(
        course.code == "CS 178"
        for course in results
    )


def test_resolver_normalizes_targets():

    catalog = CourseCatalog.from_json()

    resolver = PrerequisiteResolver(
        catalog.get_all_courses()
    )

    result = resolver.resolve(
        target_courses=["COMPSCI175"],
        completed_courses=[
            "cs171",
            "compsci178",
        ],
    )

    assert result == {
        "CS 175",
    }


def test_scheduler_normalizes_inputs():

    catalog = CourseCatalog.from_json()

    scheduler = AcademicScheduler(
        catalog.get_all_courses()
    )

    plan = scheduler.generate_plan(
        completed_courses=[
            "cs171",
            "COMPSCI 178",
        ],
        target_courses=[
            "compsci175",
        ],
    )

    assert plan.is_complete

    assert plan.total_units == 4

    assert len(plan.quarters) == 1

    assert (
        plan.quarters[0].courses[0].code
        == "CS 175"
    )


def test_degree_audit_normalizes_completed_courses():

    catalog = DegreeCatalog.from_directory()

    program = catalog.get_program(
        "cs-intelligent-systems"
    )

    assert program is not None

    audit = DegreeAudit(program).evaluate([
        "compsci171",
        "CS178",
        "cs175",
    ])

    requirement = next(
        item
        for item in audit["requirements"]
        if item["id"] ==
        "intelligent-systems-core"
    )

    assert requirement["is_satisfied"]

    assert requirement["remaining_count"] == 0


def test_degree_planner_normalizes_completed_courses():

    courses = CourseCatalog.from_json()

    degrees = DegreeCatalog.from_directory()

    program = degrees.get_program(
        "cs-intelligent-systems"
    )

    assert program is not None

    planner = DegreePlanner(
        courses.get_all_courses()
    )

    targets = planner.select_targets(
        program,
        completed_courses=[
            "compsci171",
            "cs178",
            "COMPSCI175",
        ],
    )

    assert "CS 171" not in targets

    assert "CS 178" not in targets

    assert "CS 175" not in targets
