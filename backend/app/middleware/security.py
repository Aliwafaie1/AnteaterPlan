
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request


class SecurityHeadersMiddleware(BaseHTTPMiddleware):

    def __init__(self, app, production: bool = False):

        super().__init__(app)

        self.production = production

    async def dispatch(self, request: Request, call_next):

        response = await call_next(request)

        response.headers["X-Content-Type-Options"] = "nosniff"

        response.headers["X-Frame-Options"] = "DENY"

        response.headers["Referrer-Policy"] = (
            "strict-origin-when-cross-origin"
        )

        response.headers["Permissions-Policy"] = (
            "camera=(), microphone=(), geolocation=()"
        )

        if self.production:

            response.headers["Strict-Transport-Security"] = (
                "max-age=31536000"
            )

            response.headers["Cache-Control"] = "no-store"

        return response
