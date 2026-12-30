
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]

CATALOG_PATH = ROOT / "data" / "courses.json"


NEW_COURSES = [
    {
        "code": "STATS 110",
        "title": "Statistical Methods for Data Analysis I",
        "units": 4,
        "prerequisites": [],
        "alternative_prerequisites": [
            [
                "STATS 67",
                "STATS 120C"
            ]
        ],
        "offered_quarters": [
            "Fall",
            "Winter",
            "Spring"
        ]
    },
    {
        "code": "STATS 111",
        "title": "Statistical Methods for Data Analysis II",
        "units": 4,
        "prerequisites": [
            "STATS 110"
        ],
        "alternative_prerequisites": [],
        "offered_quarters": [
            "Fall",
            "Winter",
            "Spring"
        ]
    },
    {
        "code": "STATS 112",
        "title": "Statistical Methods for Data Analysis III",
        "units": 4,
        "prerequisites": [
            "STATS 111"
        ],
        "alternative_prerequisites": [],
        "offered_quarters": [
            "Fall",
            "Winter",
            "Spring"
        ]
    },
    {
        "code": "STATS 140",
        "title": "Multivariate Statistical Methods",
        "units": 4,
        "prerequisites": [
            "STATS 120C",
            "MATH 3A"
        ],
        "alternative_prerequisites": [],
        "offered_quarters": [
            "Fall",
            "Winter",
            "Spring"
        ]
    }
]


def main():

    with CATALOG_PATH.open(
        "r",
        encoding="utf-8",
    ) as file:

        courses = json.load(file)

    existing_codes = {
        course["code"]
        for course in courses
    }

    added = 0

    for course in NEW_COURSES:

        code = course["code"]

        if code in existing_codes:

            print(f"Already exists: {code}")

            continue

        courses.append(course)

        existing_codes.add(code)

        added += 1

        print(f"Added: {code}")

    with CATALOG_PATH.open(
        "w",
        encoding="utf-8",
    ) as file:

        json.dump(
            courses,
            file,
            indent=2,
            ensure_ascii=False,
        )

        file.write("\n")

    print()

    print(f"New courses added: {added}")

    print(f"Total catalog courses: {len(courses)}")


if __name__ == "__main__":

    main()
