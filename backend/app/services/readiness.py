
from app.config import Settings

from app.domain.catalog import CourseCatalog

from app.domain.degree_catalog import DegreeCatalog


def check_readiness(
    settings: Settings,
) -> dict:

    checks = {
        "course_catalog": False,
        "degree_catalog": False,
    }

    try:

        catalog = CourseCatalog.from_json()

        checks["course_catalog"] = bool(
            catalog.get_all_courses()
        )

    except Exception:

        checks["course_catalog"] = False

    try:

        degrees = DegreeCatalog.from_directory()

        checks["degree_catalog"] = bool(
            degrees.get_all_programs()
        )

    except Exception:

        checks["degree_catalog"] = False

    if settings.enable_saved_plans:

        checks["database"] = False

        try:

            from sqlalchemy import text

            from app.db.database import engine

            with engine.connect() as connection:

                connection.execute(
                    text("SELECT 1")
                )

            checks["database"] = True

        except Exception:

            checks["database"] = False

    ready = all(checks.values())

    return {
        "status": (
            "ready"
            if ready
            else "unavailable"
        ),
        "checks": checks,
    }
