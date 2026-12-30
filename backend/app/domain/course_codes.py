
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


COURSE_NUMBER_PATTERN = re.compile(
    r"^H?\d+[A-Z]*$"
)


DEPARTMENT_PREFIXES = sorted(
    DEPARTMENT_ALIASES,
    key=len,
    reverse=True,
)


def normalize_course_code(code: str) -> str:

    cleaned = code.strip().upper()

    compact = re.sub(
        r"\s+",
        "",
        cleaned,
    )

    for prefix in DEPARTMENT_PREFIXES:

        if not compact.startswith(prefix):

            continue

        number = compact[len(prefix):]

        if COURSE_NUMBER_PATTERN.fullmatch(number):

            department = DEPARTMENT_ALIASES[prefix]

            return f"{department} {number}"

    return cleaned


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
