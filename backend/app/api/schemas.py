
from typing import Literal

from pydantic import BaseModel, Field
from datetime import datetime
from uuid import UUID

Quarter = Literal["Fall", "Winter", "Spring"]


class CourseResponse(BaseModel):
    code: str
    title: str
    units: int
    prerequisites: list[str]
    alternative_prerequisites: list[list[str]]
    offered_quarters: list[str]


class PlanRequest(BaseModel):
    completed_courses: list[str] = Field(
        default_factory=list
    )

    start_quarter: Quarter = "Fall"

    start_year: int = Field(
        default=2027,
        ge=2020,
        le=2100
    )

    max_units: int = Field(
        default=16,
        ge=1,
        le=28
    )

    max_quarters: int = Field(
        default=12,
        ge=1,
        le=24
    )


class QuarterResponse(BaseModel):
    quarter: str
    year: int
    courses: list[CourseResponse]
    total_units: int


class PlanResponse(BaseModel):
    quarters: list[QuarterResponse]
    unscheduled_courses: list[str]
    total_units: int
    is_complete: bool


class SavePlanRequest(BaseModel):

    name: str = Field(
        min_length=1,
        max_length=120
    )

    request: PlanRequest


class UpdatePlanRequest(BaseModel):

    name: str = Field(
        min_length=1,
        max_length=120
    )

    request: PlanRequest | None = None


class SavedPlanResponse(BaseModel):

    id: UUID
    name: str
    request_data: PlanRequest
    plan_data: PlanResponse
    created_at: datetime
    updated_at: datetime
