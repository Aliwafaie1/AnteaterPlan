
import json
import pytest

from app.domain.catalog import CourseCatalog
from app.domain.course import Course
from pathlib import Path

FIXTURE_CATALOG_PATH = (
    Path(__file__).resolve().parent
    / "fixtures"
    / "courses.json"
)

def test_load_catalog():
    catalog = CourseCatalog.from_json(FIXTURE_CATALOG_PATH)

    assert len(catalog.get_all_courses()) == 5


def test_get_course():
    catalog = CourseCatalog.from_json(FIXTURE_CATALOG_PATH)

    course = catalog.get_course("ICS 31")

    assert course is not None
    assert course.units == 4


def test_unknown_course():
    catalog = CourseCatalog.from_json(FIXTURE_CATALOG_PATH)

    assert catalog.get_course("UNKNOWN") is None


def test_search_by_code():
    catalog = CourseCatalog.from_json(FIXTURE_CATALOG_PATH)

    results = catalog.search("ics 31")

    assert len(results) == 1
    assert results[0].code == "ICS 31"


def test_search_by_title():
    catalog = CourseCatalog.from_json(FIXTURE_CATALOG_PATH)

    results = catalog.search("organization")

    assert len(results) == 1
    assert results[0].code == "ICS 51"


def test_search_no_results():
    catalog = CourseCatalog.from_json(FIXTURE_CATALOG_PATH)

    assert catalog.search("nonexistent") == []


def test_duplicate_course():
    courses = [
        Course("A", "Course A", 4),
        Course("A", "Duplicate A", 4)
    ]

    with pytest.raises(ValueError, match="Duplicate"):
        CourseCatalog(courses)


def test_invalid_units():
    with pytest.raises(ValueError):
        Course("A", "Course A", -4)


def test_empty_course_code():
    with pytest.raises(ValueError):
        Course("", "Course A", 4)


def test_invalid_quarter():
    with pytest.raises(ValueError):
        Course(
            "A", "Course A", 4,
            offered_quarters=["Invalid"]
        )


def test_empty_alternative_group():
    with pytest.raises(ValueError):
        Course(
            "A", "Course A", 4,
            alternative_prerequisites=[[]]
        )


def test_invalid_json_structure(tmp_path):
    path = tmp_path / "invalid.json"
    path.write_text(json.dumps({"invalid": True}))

    with pytest.raises(ValueError):
        CourseCatalog.from_json(path)
