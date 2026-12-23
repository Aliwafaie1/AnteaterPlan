
from app.domain.course import Course
from app.domain.graph import PrerequisiteGraph
from app.domain.plan import AcademicPlan, QuarterPlan


class AcademicScheduler:

    QUARTERS = ["Fall", "Winter", "Spring"]

    def __init__(self, courses: list[Course]):
        self.courses = {
            course.code: course for course in courses
        }

        self.graph = PrerequisiteGraph()

        for course in courses:
            self.graph.add_course(course.code)

            for prerequisite in course.prerequisites:
                self.graph.add_prerequisite(
                    prerequisite,
                    course.code
                )

    def is_eligible(
        self,
        course: Course,
        completed: set[str],
        quarter: str
    ) -> bool:

        prerequisites_met = all(
            prerequisite in completed
            for prerequisite in course.prerequisites
        )

        offered = quarter in course.offered_quarters

        return (
            course.code not in completed
            and prerequisites_met
            and offered
        )
