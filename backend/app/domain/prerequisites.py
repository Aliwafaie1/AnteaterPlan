
from dataclasses import dataclass, field

@dataclass
class PrerequisiteRule:
    required: list[str] = field(default_factory=list)

    alternatives: list[list[str]] = field(
        default_factory=list
    )

    def is_satisfied(self, completed: set[str]) -> bool:

        required_met = all(
            course in completed
            for course in self.required
        )

        alternatives_met = all(
            any(course in completed for course in group)
            for group in self.alternatives
        )

        return required_met and alternatives_met
