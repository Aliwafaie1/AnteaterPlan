
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.schemas import (
    SavePlanRequest,
    UpdatePlanRequest,
    SavedPlanResponse
)

from app.services.planning import generate_academic_plan
from app.db.database import get_db
from app.db.models import SavedPlan


router = APIRouter(
    prefix="/saved-plans",
    tags=["Saved Plans"]
)


def generate_saved_schedule(request):

    try:
        return generate_academic_plan(
            **request.model_dump()
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error


def serialize_plan(plan: SavedPlan):

    return {
        "id": plan.id,
        "name": plan.name,
        "request_data": plan.request_data,
        "plan_data": plan.plan_data,
        "created_at": plan.created_at,
        "updated_at": plan.updated_at
    }


def find_plan(plan_id: UUID, db: Session):

    plan = db.get(SavedPlan, plan_id)

    if plan is None:
        raise HTTPException(
            status_code=404,
            detail="Academic plan not found."
        )

    return plan


@router.post(
    "",
    response_model=SavedPlanResponse,
    status_code=201
)
def create_saved_plan(
    payload: SavePlanRequest,
    db: Session = Depends(get_db)
):

    generated = generate_saved_schedule(payload.request)

    plan = SavedPlan(
        name=payload.name,
        request_data=payload.request.model_dump(
            mode="json"
        ),
        plan_data=generated
    )

    db.add(plan)
    db.commit()
    db.refresh(plan)

    return serialize_plan(plan)


@router.get(
    "",
    response_model=list[SavedPlanResponse]
)
def list_saved_plans(
    db: Session = Depends(get_db)
):

    statement = select(SavedPlan).order_by(
        SavedPlan.created_at.desc()
    )

    plans = db.scalars(statement).all()

    return [
        serialize_plan(plan)
        for plan in plans
    ]


@router.get(
    "/{plan_id}",
    response_model=SavedPlanResponse
)
def get_saved_plan(
    plan_id: UUID,
    db: Session = Depends(get_db)
):

    return serialize_plan(
        find_plan(plan_id, db)
    )


@router.patch(
    "/{plan_id}",
    response_model=SavedPlanResponse
)
def update_saved_plan(
    plan_id: UUID,
    payload: UpdatePlanRequest,
    db: Session = Depends(get_db)
):

    plan = find_plan(plan_id, db)

    if payload.request is not None:
        generated = generate_saved_schedule(payload.request)

        plan.request_data = payload.request.model_dump(
            mode="json"
        )

        plan.plan_data = generated

    plan.name = payload.name

    db.commit()
    db.refresh(plan)

    return serialize_plan(plan)


@router.delete(
    "/{plan_id}",
    status_code=204
)
def delete_saved_plan(
    plan_id: UUID,
    db: Session = Depends(get_db)
):

    plan = find_plan(plan_id, db)

    db.delete(plan)
    db.commit()
