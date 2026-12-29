
from app.domain.catalog import CourseCatalog
from app.domain.degree_catalog import DegreeCatalog
from app.domain.graph import PrerequisiteGraph


def validate_catalog(
    catalog: CourseCatalog,
    degrees: DegreeCatalog,
    external_courses: set[str] | None = None,
) -> list[str]:

    external = external_courses or set()

    courses = catalog.get_all_courses()

    known_codes = {
        course.code
        for course in courses
    }

    valid_codes = known_codes | external

    errors: list[str] = []

    graph = PrerequisiteGraph()

    for course in courses:

        graph.add_course(course.code)

        if not course.offered_quarters:

            errors.append(
                f"{course.code}: no available quarters"
            )

        for prerequisite in course.prerequisites:

            if prerequisite not in valid_codes:

                errors.append(
                    f"{course.code}: unknown prerequisite "
                    f"{prerequisite}"
                )

            if prerequisite in known_codes:

                graph.add_prerequisite(
                    prerequisite,
                    course.code,
                )

        for group in course.alternative_prerequisites:

            for option in group:

                if option not in valid_codes:

                    errors.append(
                        f"{course.code}: unknown alternative "
                        f"prerequisite {option}"
                    )

    try:

        graph.topological_sort()

    except ValueError as error:

        errors.append(str(error))

    for program in degrees.get_all_programs():

        if not program.requirements:

            errors.append(
                f"{program.id}: no degree requirements"
            )

        requirement_ids: set[str] = set()

        for requirement in program.requirements:

            if requirement.id in requirement_ids:

                errors.append(
                    f"{program.id}: duplicate requirement "
                    f"{requirement.id}"
                )

            requirement_ids.add(requirement.id)

            for code in requirement.courses:

                if code not in valid_codes:

                    errors.append(
                        f"{program.id}: unknown degree "
                        f"course {code}"
                    )

    return sorted(errors)
