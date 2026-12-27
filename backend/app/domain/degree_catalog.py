
import json

from pathlib import Path

from app.domain.degree import (
    DegreeProgram,
    DegreeRequirement,
)


DEFAULT_DEGREE_PATH = (
    Path(__file__).resolve().parents[3]
    / "data"
    / "degrees"
)


class DegreeCatalog:

    def __init__(
        self,
        programs: list[DegreeProgram]
    ):

        self.programs: dict[str, DegreeProgram] = {}

        for program in programs:

            if program.id in self.programs:
                raise ValueError(
                    f"Duplicate degree program: {program.id}"
                )

            self.programs[program.id] = program

    @classmethod
    def from_directory(
        cls,
        path: str | Path = DEFAULT_DEGREE_PATH
    ) -> "DegreeCatalog":

        programs = []

        for file_path in sorted(Path(path).glob("*.json")):

            with open(
                file_path,
                "r",
                encoding="utf-8"
            ) as file:

                data = json.load(file)

            requirements = [
                DegreeRequirement(**requirement)
                for requirement in data["requirements"]
            ]

            program = DegreeProgram(
                id=data["id"],
                name=data["name"],
                specialization=data["specialization"],
                catalog_year=data["catalog_year"],
                requirements=requirements,
            )

            programs.append(program)

        return cls(programs)

    def get_program(
        self,
        program_id: str
    ) -> DegreeProgram | None:

        return self.programs.get(program_id)

    def get_all_programs(
        self
    ) -> list[DegreeProgram]:

        return list(self.programs.values())
