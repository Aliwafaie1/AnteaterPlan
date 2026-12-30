
import re


DEPARTMENT_ALIASES = {
    "COMPSCI": "CS",
    "COMPUTERSCIENCE": "CS",
    "CS": "CS",
    "I&CSCI": "ICS",
    "ICSCI": "ICS",
    "ICS": "ICS",
    "MATHEMATICS": "MATH",
    "MATH": "MATH",
    "STATISTICS": "STATS",
    "STATS": "STATS",
    "INFORMATICS": "IN4MATX",
    "IN4MATX": "IN4MATX",
    "EECS": "EECS",
    "SWE": "SWE",
}


COURSE_PATTERN = re.compile(
    r"^([A-Z0-9&]+?)(H?\d+[A-Z]*)$"
)


def normalize_course_code(code: str) -> str:

    cleaned = code.strip().upper()

    compact = re.sub(
        r"\s+",
        "",
        cleaned,
    )

    match = COURSE_PATTERN.fullmatch(compact)

    if match is None:
        return cleaned

    department, number = match.groups()

    department = DEPARTMENT_ALIASES.get(
        department,
        department,
    )

    return f"{department} {number}"


def normalize_course_codes(
    codes: list[str],
) -> list[str]:

    normalized = [
        normalize_course_code(code)
        for code in codes
        if code.strip()
    ]

    return list(
        dict.fromkeys(normalized)
    )
