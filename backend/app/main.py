
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import Settings

from app.api.courses import router as courses_router
from app.api.plans import router as plans_router
from app.api.degrees import router as degrees_router

from app.services.readiness import check_readiness

from app.middleware.security import SecurityHeadersMiddleware


def create_app(
    settings: Settings | None = None,
) -> FastAPI:

    config = settings or Settings.from_env()

    if (
        config.is_production
        and config.enable_saved_plans
    ):

        raise ValueError(
            "Persistent saved plans are not "
            "permitted in production."
        )

    application = FastAPI(
        title="AnteaterPlan API",
        description=(
            "Intelligent academic planning platform "
            "for UCI students."
        ),
        version="0.1.0",
        docs_url=(
            "/docs"
            if config.enable_docs
            else None
        ),
        redoc_url=(
            "/redoc"
            if config.enable_docs
            else None
        ),
        openapi_url=(
            "/openapi.json"
            if config.enable_docs
            else None
        ),
    )

    application.state.settings = config

    application.add_middleware(
        CORSMiddleware,
        allow_origins=list(config.cors_origins),
        allow_credentials=False,
        allow_methods=[
            "GET",
            "POST",
            "PATCH",
            "DELETE",
        ],
        allow_headers=[
            "Content-Type",
        ],
    )

    application.add_middleware(
        SecurityHeadersMiddleware,
        production=config.is_production,
    )

    application.include_router(
        courses_router,
        prefix="/api/v1",
    )

    application.include_router(
        plans_router,
        prefix="/api/v1",
    )

    application.include_router(
        degrees_router,
        prefix="/api/v1",
    )

    if config.enable_saved_plans:

        from app.api.saved_plans import (
            router as saved_plans_router,
        )

        application.include_router(
            saved_plans_router,
            prefix="/api/v1",
        )

    @application.get("/")
    def root():

        return {
            "message": "Welcome to AnteaterPlan"
        }

    @application.get("/health")
    def health_check():

        return {
            "status": "healthy"
        }

    @application.get("/ready")
    def readiness_check():

        result = check_readiness(config)

        return JSONResponse(
            content=result,
            status_code=(
                200
                if result["status"] == "ready"
                else 503
            ),
        )

    @application.get("/api/v1/config")
    def public_config():

        return {
            "saved_plans_enabled":
                config.enable_saved_plans,
        }

    return application


app = create_app()
