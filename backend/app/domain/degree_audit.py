
from app.domain.degree import DegreeProgram

from app.domain.course_codes import (
    normalize_course_codes,
)


class DegreeAudit:

    def __init__(self, program: DegreeProgram):

        self.program = program


    def evaluate(
        self,
        completed_courses: list[str],
    ) -> dict:

        completed = set(
            normalize_course_codes(
                completed_courses
            )
        )

        results = []


        for requirement in self.program.requirements:

            matched_courses = sorted(
                set(requirement.courses)
                & completed
            )

            remaining_options = sorted(
                set(requirement.courses)
                - completed
            )

            results.append({
                "id": requirement.id,
                "name": requirement.name,
                "minimum_courses":
                    requirement.minimum_courses,
                "completed_courses":
                    matched_courses,
                "remaining_options":
                    remaining_options,
                "remaining_count":
                    requirement.remaining_count(
                        completed
                    ),
                "is_satisfied":
                    requirement.is_satisfied(
                        completed
                    ),
            })


        total = len(results)

        satisfied = sum(
            result["is_satisfied"]
            for result in results
        )


        return {
            "program_id": self.program.id,
            "program_name": self.program.name,
            "specialization":
                self.program.specialization,
            "catalog_year":
                self.program.catalog_year,
            "requirements": results,
            "total_requirements": total,
            "satisfied_requirements": satisfied,
            "progress_percentage": round(
                satisfied / total * 100,
                2,
            ) if total else 0,
            "is_complete":
                self.program.is_complete(
                    completed
                ),
        }
