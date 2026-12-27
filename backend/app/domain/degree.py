
from dataclasses import dataclass, field


@dataclass
class DegreeRequirement:
    id: str
    name: str
    courses: list[str]
    minimum_courses: int

    def __post_init__(self) -> None:

        if not self.courses:
            raise ValueError(
                "Requirement must contain courses."
            )

        if len(set(self.courses)) != len(self.courses):
            raise ValueError(
                "Requirement contains duplicate courses."
            )

        if not 1 <= self.minimum_courses <= len(self.courses):
            raise ValueError(
                "Invalid minimum course requirement."
            )

    def completed_count(
        self,
        completed: set[str]
    ) -> int:

        return len(
            set(self.courses) & completed
        )

    def remaining_count(
        self,
        completed: set[str]
    ) -> int:

        return max(
            0,
            self.minimum_courses -
            self.completed_count(completed)
        )

    def is_satisfied(
        self,
        completed: set[str]
    ) -> bool:

        return self.remaining_count(completed) == 0


@dataclass
class DegreeProgram:
    id: str
    name: str
    specialization: str
    catalog_year: str

    requirements: list[DegreeRequirement] = field(
        default_factory=list
    )

    def is_complete(
        self,
        completed: set[str]
    ) -> bool:

        return bool(self.requirements) and all(
            requirement.is_satisfied(completed)
            for requirement in self.requirements
        )
