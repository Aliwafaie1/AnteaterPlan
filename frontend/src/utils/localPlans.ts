
import type {
  AcademicPlan,
  PlanRequest,
  SavedPlan,
} from '../types'


const STORAGE_KEY =
  'anteaterplan.saved-plans.v1'


export function getLocalPlans(): SavedPlan[] {

  const raw = localStorage.getItem(
    STORAGE_KEY,
  )

  if (!raw) {
    return []
  }

  let parsed: unknown

  try {

    parsed = JSON.parse(raw)

  } catch {

    throw new Error(
      'Saved plan storage is corrupted.',
    )

  }

  if (!Array.isArray(parsed)) {

    throw new Error(
      'Saved plan storage is invalid.',
    )

  }

  return parsed as SavedPlan[]

}


function writePlans(plans: SavedPlan[]) {

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(plans),
  )

}


function validateName(name: string): string {

  const trimmed = name.trim()

  if (!trimmed) {

    throw new Error(
      'Plan names cannot be empty.',
    )

  }

  if (trimmed.length > 120) {

    throw new Error(
      'Plan names cannot exceed 120 characters.',
    )

  }

  return trimmed

}


export function saveLocalPlan(
  name: string,
  request: PlanRequest,
  plan: AcademicPlan,
): SavedPlan {

  const validName = validateName(name)

  const now = new Date().toISOString()

  const saved: SavedPlan = {
    id: crypto.randomUUID(),
    name: validName,
    request_data: request,
    plan_data: plan,
    created_at: now,
    updated_at: now,
  }

  writePlans([
    saved,
    ...getLocalPlans(),
  ])

  return saved

}


export function updateLocalPlan(
  id: string,
  name: string,
  request?: PlanRequest,
  plan?: AcademicPlan,
): SavedPlan {

  const validName = validateName(name)

  const plans = getLocalPlans()

  const existing = plans.find(
    item => item.id === id,
  )

  if (!existing) {

    throw new Error(
      'Academic plan not found.',
    )

  }

  if (
    (request === undefined)
    !==
    (plan === undefined)
  ) {

    throw new Error(
      'Updated request and plan must be provided together.',
    )

  }

  const updated: SavedPlan = {
    ...existing,
    name: validName,
    request_data:
      request ?? existing.request_data,
    plan_data:
      plan ?? existing.plan_data,
    updated_at:
      new Date().toISOString(),
  }

  writePlans(
    plans.map(item =>
      item.id === id
        ? updated
        : item,
    ),
  )

  return updated

}


export function deleteLocalPlan(
  id: string,
): void {

  const plans = getLocalPlans()

  if (!plans.some(plan => plan.id === id)) {

    throw new Error(
      'Academic plan not found.',
    )

  }

  writePlans(
    plans.filter(plan => plan.id !== id),
  )

}
