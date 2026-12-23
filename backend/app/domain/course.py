
from dataclasses import dataclass, field


@dataclass
class Course:
    code: str
    title: str
    units: int
    prerequisites: list[str] = field(default_factory=list)
    offered_quarters: list[str] = field(
        default_factory=lambda: ["Fall", "Winter", "Spring"]
    )
