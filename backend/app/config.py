
import os

from dataclasses import dataclass
from pathlib import Path
from urllib.parse import urlsplit

from dotenv import load_dotenv


ENV_PATH = (
    Path(__file__).resolve().parents[2]
    / ".env"
)

load_dotenv(ENV_PATH)


def read_bool(
    name: str,
    default: bool,
) -> bool:

    value = os.getenv(name)

    if value is None:
        return default

    normalized = value.strip().lower()

    if normalized in {"true", "1", "yes"}:
        return True

    if normalized in {"false", "0", "no"}:
        return False

    raise ValueError(
        f"Invalid boolean configuration: {name}"
    )


def read_origins(
    value: str,
) -> tuple[str, ...]:

    origins = tuple(
        dict.fromkeys(
            origin.strip().rstrip("/")
            for origin in value.split(",")
            if origin.strip()
        )
    )

    for origin in origins:

        parsed = urlsplit(origin)

        if (
            parsed.scheme not in {"http", "https"}
            or not parsed.hostname
            or parsed.username is not None
            or parsed.password is not None
            or parsed.path
            or parsed.query
            or parsed.fragment
            or "*" in origin
        ):

            raise ValueError(
                f"Invalid CORS origin: {origin}"
            )

    return origins


@dataclass(frozen=True)
class Settings:

    environment: str

    cors_origins: tuple[str, ...]

    enable_docs: bool

    enable_saved_plans: bool

    database_url: str | None


    @property
    def is_production(self) -> bool:

        return self.environment == "production"


    @classmethod
    def from_env(cls) -> "Settings":

        environment = os.getenv(
            "APP_ENV",
            "development",
        ).strip().lower()

        if environment not in {
            "development",
            "testing",
            "production",
        }:

            raise ValueError(
                "Invalid APP_ENV configuration."
            )

        production = (
            environment == "production"
        )

        default_origins = (
            ""
            if production
            else (
                "http://localhost:5173,"
                "http://127.0.0.1:5173"
            )
        )

        cors_origins = read_origins(
            os.getenv(
                "CORS_ORIGINS",
                default_origins,
            )
        )

        enable_docs = read_bool(
            "ENABLE_DOCS",
            not production,
        )

        enable_saved_plans = read_bool(
            "ENABLE_SAVED_PLANS",
            not production,
        )

        database_url = (
            os.getenv("DATABASE_URL") or None
        )

        if production and enable_saved_plans:

            raise ValueError(
                "Persistent saved plans cannot be "
                "enabled in production without "
                "authentication and ownership checks."
            )

        if enable_saved_plans and not database_url:

            raise ValueError(
                "DATABASE_URL is required when "
                "persistent saved plans are enabled."
            )

        return cls(
            environment=environment,
            cors_origins=cors_origins,
            enable_docs=enable_docs,
            enable_saved_plans=enable_saved_plans,
            database_url=database_url,
        )
