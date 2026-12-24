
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

    
    def __post_init__(self) -> None:
        if not isinstance(self.code, str) or not self.code.strip():
            raise ValueError("Course code cannot be empty.")

        if not isinstance(self.title, str) or not self.title.strip():
            raise ValueError("Course title cannot be empty.")

        if type(self.units) is not int or self.units <= 0:
            raise ValueError("Course units must be positive integers.")

        valid_quarters = {"Fall", "Winter", "Spring"}

        if not set(self.offered_quarters).issubset(valid_quarters):
            raise ValueError("Invalid quarter availability.")

        if self.code in self.prerequisites:
            raise ValueError("Course cannot require itself.")

        for group in self.alternative_prerequisites:
            if not group:
                raise ValueError(
                    "Alternative prerequisite group cannot be empty."
                )

            if self.code in group:
                raise ValueError("Course cannot require itself.")
