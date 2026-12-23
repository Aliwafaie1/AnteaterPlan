
from dataclasses import dataclass, field

from app.domain.course import Course


@dataclass
class QuarterPlan:
    quarter: str
    year: int
    courses: list[Course] = field(default_factory=list)

    @property
    def total_units(self) -> int:
        return sum(course.units for course in self.courses)


@dataclass
class AcademicPlan:
    quarters: list[QuarterPlan] = field(default_factory=list)
    unscheduled_courses: list[str] = field(default_factory=list)

    @property
    def total_units(self) -> int:
        return sum(
            quarter.total_units
            for quarter in self.quarters
        )

    @property
    def is_complete(self) -> bool:
        return not self.unscheduled_courses
