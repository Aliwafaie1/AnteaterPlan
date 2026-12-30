
from app.domain.course import Course

from app.domain.course_codes import (
    normalize_course_codes,
)


class PrerequisiteResolver:

    def __init__(self, courses: list[Course]):

        self.courses = {
            course.code: course
            for course in courses
        }


    def resolve(
        self,
        target_courses: list[str],
        completed_courses: list[str],
    ) -> set[str]:

        completed = set(
            normalize_course_codes(
                completed_courses
            )
        )

        targets = normalize_course_codes(
            target_courses
        )

        resolved: set[str] = set()

        for code in sorted(set(targets)):

            resolved = self._resolve_course(
                code,
                completed,
                resolved,
                set(),
            )

        return resolved


    def _resolve_course(
        self,
        code: str,
        completed: set[str],
        resolved: set[str],
        visiting: set[str],
    ) -> set[str]:

        if code in completed or code in resolved:

            return resolved

        if code in visiting:

            raise ValueError(
                f"Circular prerequisite dependency: {code}"
            )

        course = self.courses.get(code)

        if course is None:

            raise ValueError(
                f"Course not found in catalog: {code}"
            )

        visiting = visiting | {code}

        result = resolved.copy()


        # Resolve mandatory prerequisites.

        for prerequisite in course.prerequisites:

            result = self._resolve_course(
                prerequisite,
                completed,
                result,
                visiting,
            )


        # Resolve alternative prerequisite groups.

        for group in course.alternative_prerequisites:

            if any(
                option in completed or option in result
                for option in group
            ):

                continue

            candidates = []

            for option in sorted(group):

                try:

                    candidate = self._resolve_course(
                        option,
                        completed,
                        result,
                        visiting,
                    )

                    candidates.append(candidate)

                except ValueError:

                    continue

            if not candidates:

                raise ValueError(
                    f"No resolvable prerequisite option "
                    f"for {code}: {group}"
                )


            # Prefer the option requiring the fewest
            # additional courses.

            result = min(
                candidates,
                key=lambda candidate: (
                    len(candidate - result),
                    tuple(sorted(candidate)),
                ),
            )

        result.add(code)

        return result
