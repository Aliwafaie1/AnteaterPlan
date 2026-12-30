
from app.domain.course import Course
from app.domain.graph import PrerequisiteGraph
from app.domain.plan import AcademicPlan, QuarterPlan
from app.domain.resolver import PrerequisiteResolver

from app.domain.course_codes import (
    normalize_course_codes,
)


class AcademicScheduler:

    QUARTERS = ["Fall", "Winter", "Spring"]


    def __init__(self, courses: list[Course]):

        self.courses = {
            course.code: course
            for course in courses
        }

        self.graph = PrerequisiteGraph()

        for course in courses:

            self.graph.add_course(course.code)

            for prerequisite in course.prerequisites:

                self.graph.add_prerequisite(
                    prerequisite,
                    course.code,
                )


    def is_eligible(
        self,
        course: Course,
        completed: set[str],
        quarter: str,
    ) -> bool:

        prerequisites_met = (
            course.prerequisites_satisfied(
                completed
            )
        )

        offered = (
            quarter in course.offered_quarters
        )

        return (
            course.code not in completed
            and prerequisites_met
            and offered
        )


    def generate_plan(
        self,
        completed_courses: list[str],
        start_quarter: str = "Fall",
        start_year: int = 2027,
        max_units: int = 16,
        max_quarters: int = 12,
        target_courses: list[str] | None = None,
    ) -> AcademicPlan:

        if start_quarter not in self.QUARTERS:

            raise ValueError(
                "Invalid starting quarter."
            )

        if max_units <= 0:

            raise ValueError(
                "Maximum units must be positive."
            )

        if max_quarters <= 0:

            raise ValueError(
                "Maximum quarters must be positive."
            )


        completed_courses = normalize_course_codes(
            completed_courses
        )

        completed = set(completed_courses)


        if target_courses is None:

            remaining = (
                set(self.courses) - completed
            )

            ordered_courses = (
                self.graph.topological_sort()
            )

        else:

            resolver = PrerequisiteResolver(
                list(self.courses.values())
            )

            remaining = resolver.resolve(
                target_courses,
                completed_courses,
            )

            target_graph = PrerequisiteGraph()

            for code in sorted(remaining):

                target_graph.add_course(code)

                course = self.courses[code]

                for prerequisite in course.prerequisites:

                    if prerequisite in remaining:

                        target_graph.add_prerequisite(
                            prerequisite,
                            code,
                        )

            ordered_courses = (
                target_graph.topological_sort()
            )


        plan = AcademicPlan()

        quarter_index = self.QUARTERS.index(
            start_quarter
        )

        year = start_year


        for _ in range(max_quarters):

            if not remaining:

                break

            quarter = self.QUARTERS[
                quarter_index
            ]

            quarter_plan = QuarterPlan(
                quarter=quarter,
                year=year,
            )


            for code in ordered_courses:

                if code not in remaining:

                    continue

                course = self.courses[code]

                if not self.is_eligible(
                    course,
                    completed,
                    quarter,
                ):

                    continue

                if (
                    quarter_plan.total_units
                    + course.units
                    > max_units
                ):

                    continue

                quarter_plan.courses.append(
                    course
                )


            for course in quarter_plan.courses:

                completed.add(course.code)

                remaining.remove(course.code)


            plan.quarters.append(
                quarter_plan
            )


            if quarter == "Fall":

                year += 1

            quarter_index = (
                quarter_index + 1
            ) % len(self.QUARTERS)


        plan.unscheduled_courses = sorted(
            remaining
        )

        return plan
