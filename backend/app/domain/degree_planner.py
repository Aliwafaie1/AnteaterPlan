
from app.domain.course import Course
from app.domain.degree import DegreeProgram
from app.domain.resolver import PrerequisiteResolver

from app.domain.course_codes import (
    normalize_course_codes,
)


class DegreePlanner:

    def __init__(self, courses: list[Course]):

        self.courses = courses

        self.resolver = PrerequisiteResolver(
            courses
        )


    def select_targets(
        self,
        program: DegreeProgram,
        completed_courses: list[str],
    ) -> list[str]:

        completed = set(
            normalize_course_codes(
                completed_courses
            )
        )

        selected: set[str] = set()


        for requirement in program.requirements:

            while True:

                resolved = self.resolver.resolve(
                    sorted(selected),
                    sorted(completed),
                )

                projected = completed | resolved

                if requirement.is_satisfied(
                    projected
                ):

                    break

                candidates = []


                for code in sorted(
                    requirement.courses
                ):

                    if code in projected:

                        continue

                    try:

                        candidate = (
                            self.resolver.resolve(
                                sorted(
                                    selected | {code}
                                ),
                                sorted(completed),
                            )
                        )

                    except ValueError:

                        continue

                    if not candidate - projected:

                        continue

                    additional_courses = len(
                        candidate - projected
                    )

                    candidates.append((
                        additional_courses,
                        code,
                    ))


                if not candidates:

                    raise ValueError(
                        f"Unable to satisfy requirement: "
                        f"{requirement.name}"
                    )


                _, best_course = min(
                    candidates
                )

                selected.add(best_course)


        final_courses = self.resolver.resolve(
            sorted(selected),
            sorted(completed),
        )

        projected = completed | final_courses


        if not program.is_complete(projected):

            raise ValueError(
                "Unable to satisfy all modeled "
                "degree requirements."
            )


        return sorted(final_courses)
