
from dataclasses import asdict

from fastapi import APIRouter, HTTPException

from app.domain.degree_catalog import DegreeCatalog
from app.domain.degree_audit import DegreeAudit
from app.api.schemas import (
    DegreePlanRequest,
    DegreePlanResponse,
)

from app.services.degree_planning import (
    generate_degree_plan,
)

from app.api.schemas import (
    DegreeProgramResponse,
    DegreeAuditRequest,
    DegreeAuditResponse,
)


router = APIRouter(
    prefix="/degrees",
    tags=["Degree Programs"],
)

catalog = DegreeCatalog.from_directory()


@router.get(
    "",
    response_model=list[DegreeProgramResponse]
)
def get_degree_programs():

    return [
        asdict(program)
        for program in catalog.get_all_programs()
    ]


@router.get(
    "/{program_id}",
    response_model=DegreeProgramResponse
)
def get_degree_program(program_id: str):

    program = catalog.get_program(program_id)

    if program is None:
        raise HTTPException(
            status_code=404,
            detail="Degree program not found.",
        )

    return asdict(program)


@router.post(
    "/{program_id}/audit",
    response_model=DegreeAuditResponse
)
def audit_degree(
    program_id: str,
    request: DegreeAuditRequest
):

    program = catalog.get_program(program_id)

    if program is None:
        raise HTTPException(
            status_code=404,
            detail="Degree program not found.",
        )

    audit = DegreeAudit(program)

    return audit.evaluate(
        request.completed_courses
    )


@router.post(
    "/{program_id}/plan",
    response_model=DegreePlanResponse,
)
def plan_degree(
    program_id: str,
    request: DegreePlanRequest,
):

    program = catalog.get_program(program_id)

    if program is None:

        raise HTTPException(
            status_code=404,
            detail="Degree program not found.",
        )

    try:

        return generate_degree_plan(
            program=program,
            **request.model_dump(),
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error
