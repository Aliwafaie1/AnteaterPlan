
import json
from pathlib import Path

from app.domain.course import Course

from app.domain.course_codes import (
    normalize_course_code,
)


DEFAULT_CATALOG_PATH = (
    Path(__file__).resolve().parents[3]
    / "data"
    / "courses.json"
)


class CourseCatalog:

    def __init__(self, courses: list[Course]):

        self.courses: dict[str, Course] = {}

        for course in courses:

            if course.code in self.courses:

                raise ValueError(
                    f"Duplicate course: {course.code}"
                )

            self.courses[course.code] = course


    @classmethod
    def from_json(
        cls,
        path: str | Path = DEFAULT_CATALOG_PATH,
    ) -> "CourseCatalog":

        with open(
            path,
            "r",
            encoding="utf-8",
        ) as file:

            data = json.load(file)

        if not isinstance(data, list):

            raise ValueError(
                "Course catalog must contain a list."
            )

        courses = [
            Course(**record)
            for record in data
        ]

        return cls(courses)


    def get_course(
        self,
        code: str,
    ) -> Course | None:

        return self.courses.get(
            normalize_course_code(code)
        )


    def get_all_courses(self) -> list[Course]:

        return list(
            self.courses.values()
        )


    def search(self, query: str) -> list[Course]:

        query = query.strip().lower()

        normalized_query = (
            normalize_course_code(query).lower()
        )

        compact_query = (
            normalized_query.replace(" ", "")
        )

        return [
            course
            for course in self.courses.values()
            if query in course.code.lower()
            or query in course.title.lower()
            or normalized_query in course.code.lower()
            or compact_query in (
                course.code.lower().replace(" ", "")
            )
        ]
