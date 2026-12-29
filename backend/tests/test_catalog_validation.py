
from app.domain.catalog import CourseCatalog
from app.domain.course import Course

from app.domain.degree import (
    DegreeProgram,
    DegreeRequirement,
)

from app.domain.degree_catalog import DegreeCatalog

from app.domain.catalog_validation import (
    validate_catalog,
)


def test_valid_catalog():

    catalog = CourseCatalog([
        Course("A", "Course A", 4),
        Course("B", "Course B", 4, ["A"]),
    ])

    degrees = DegreeCatalog([])

    assert validate_catalog(
        catalog, degrees
    ) == []


def test_unknown_prerequisite():

    catalog = CourseCatalog([
        Course("A", "Course A", 4, ["UNKNOWN"]),
    ])

    errors = validate_catalog(
        catalog, DegreeCatalog([])
    )

    assert any(
        "unknown prerequisite" in error
        for error in errors
    )


def test_external_prerequisite():

    catalog = CourseCatalog([
        Course("A", "Course A", 4, ["EXTERNAL"]),
    ])

    assert validate_catalog(
        catalog,
        DegreeCatalog([]),
        external_courses={"EXTERNAL"},
    ) == []


def test_unknown_alternative():

    catalog = CourseCatalog([
        Course(
            "A",
            "Course A",
            4,
            alternative_prerequisites=[
                ["UNKNOWN"]
            ],
        ),
    ])

    errors = validate_catalog(
        catalog, DegreeCatalog([])
    )

    assert any(
        "unknown alternative" in error
        for error in errors
    )


def test_circular_dependency():

    catalog = CourseCatalog([
        Course("A", "Course A", 4, ["B"]),
        Course("B", "Course B", 4, ["A"]),
    ])

    errors = validate_catalog(
        catalog, DegreeCatalog([])
    )

    assert any(
        "Circular" in error
        for error in errors
    )


def test_missing_quarter_availability():

    catalog = CourseCatalog([
        Course(
            "A",
            "Course A",
            4,
            offered_quarters=[],
        ),
    ])

    errors = validate_catalog(
        catalog, DegreeCatalog([])
    )

    assert any(
        "no available quarters" in error
        for error in errors
    )


def test_unknown_degree_course():

    catalog = CourseCatalog([])

    program = DegreeProgram(
        id="test",
        name="Test Degree",
        specialization="Test",
        catalog_year="2026-2027",
        requirements=[
            DegreeRequirement(
                id="required",
                name="Required Course",
                courses=["UNKNOWN"],
                minimum_courses=1,
            )
        ],
    )

    errors = validate_catalog(
        catalog,
        DegreeCatalog([program]),
    )

    assert any(
        "unknown degree course" in error
        for error in errors
    )


def test_empty_degree_program():

    program = DegreeProgram(
        id="empty",
        name="Empty Degree",
        specialization="None",
        catalog_year="2026-2027",
    )

    errors = validate_catalog(
        CourseCatalog([]),
        DegreeCatalog([program]),
    )

    assert any(
        "no degree requirements" in error
        for error in errors
    )


def test_duplicate_requirement_ids():

    requirement = DegreeRequirement(
        id="duplicate",
        name="Required Course",
        courses=["A"],
        minimum_courses=1,
    )

    program = DegreeProgram(
        id="test",
        name="Test Degree",
        specialization="Test",
        catalog_year="2026-2027",
        requirements=[
            requirement,
            requirement,
        ],
    )

    errors = validate_catalog(
        CourseCatalog([
            Course("A", "Course A", 4)
        ]),
        DegreeCatalog([program]),
    )

    assert any(
        "duplicate requirement" in error
        for error in errors
    )


def test_application_catalog_integrity():

    catalog = CourseCatalog.from_json()

    degrees = DegreeCatalog.from_directory()

    errors = validate_catalog(
        catalog,
        degrees,
        external_courses={
            "ICS H32",
            "EECS 40",
        },
    )

    assert errors == []
