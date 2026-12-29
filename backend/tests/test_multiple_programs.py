
import json

import pytest

from app.domain.degree_catalog import DegreeCatalog

from app.domain.degree import (
    DegreeProgram,
    DegreeRequirement,
)


def make_program(program_id, year):

    return DegreeProgram(
        id=program_id,
        name="Computer Science",
        specialization="Test Program",
        catalog_year=year,
        requirements=[
            DegreeRequirement(
                id="core",
                name="Core Requirements",
                courses=["ICS 31"],
                minimum_courses=1,
            )
        ],
    )


def test_multiple_programs():

    first = make_program(
        "legacy-program",
        "2025-2026",
    )

    second = make_program(
        "new-program",
        "2026-2027",
    )

    catalog = DegreeCatalog([
        first,
        second,
    ])

    assert len(
        catalog.get_all_programs()
    ) == 2

    assert catalog.get_program(
        "legacy-program"
    ).catalog_year == "2025-2026"

    assert catalog.get_program(
        "new-program"
    ).catalog_year == "2026-2027"


def test_duplicate_program_ids():

    first = make_program(
        "duplicate",
        "2025-2026",
    )

    second = make_program(
        "duplicate",
        "2026-2027",
    )

    with pytest.raises(ValueError):

        DegreeCatalog([
            first,
            second,
        ])


def test_unknown_program():

    catalog = DegreeCatalog([
        make_program(
            "legacy",
            "2025-2026",
        )
    ])

    assert catalog.get_program(
        "unknown"
    ) is None


def test_load_multiple_program_files(tmp_path):

    for program_id, year in [
        ("legacy", "2025-2026"),
        ("current", "2026-2027"),
    ]:

        data = {
            "id": program_id,
            "name": "Computer Science",
            "specialization": "Test",
            "catalog_year": year,
            "requirements": [
                {
                    "id": "core",
                    "name": "Core",
                    "courses": ["ICS 31"],
                    "minimum_courses": 1,
                }
            ],
        }

        file_path = (
            tmp_path / f"{program_id}.json"
        )

        file_path.write_text(
            json.dumps(data),
            encoding="utf-8",
        )

    catalog = DegreeCatalog.from_directory(
        tmp_path
    )

    assert len(
        catalog.get_all_programs()
    ) == 2

    assert catalog.get_program(
        "legacy"
    ) is not None

    assert catalog.get_program(
        "current"
    ) is not None
