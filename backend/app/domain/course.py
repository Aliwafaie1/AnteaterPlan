
from dataclasses import dataclass, field

from app.domain.prerequisites import PrerequisiteRule

@dataclass
class Course:
    code: str
    title: str
    units: int

    prerequisites: list[str] = field(
        default_factory=list
    )

    offered_quarters: list[str] = field(
        default_factory=lambda: ["Fall", "Winter", "Spring"]
    )

    alternative_prerequisites: list[list[str]] = field(
        default_factory=list
    )

    def prerequisites_satisfied(
        self, completed: set[str]
    ) -> bool:

        rule = PrerequisiteRule(
            required=self.prerequisites,
            alternatives=self.alternative_prerequisites
        )

        return rule.is_satisfied(completed)
    