
import type {
  Course,
  PlanRequest,
  AcademicPlan,
  SavedPlan,
  DegreeProgram,
  DegreeAudit,
  DegreePlanRequest,
  DegreePlanResponse,
} from '../types'

const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://127.0.0.1:8000/api/v1'

async function request<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    }
  )

  if (!response.ok) {

    const body = await response.json().catch(() => null)

    const detail = body?.detail

    const message =
      typeof detail === 'string'
        ? detail
        : `API request failed: ${response.status}`

    throw new Error(message)

  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

export const api = {

  getCourses(query = '') {

    return request<Course[]>(
      `/courses?q=${encodeURIComponent(query)}`
    )

  },

  generatePlan(payload: PlanRequest) {

    return request<AcademicPlan>(
      '/plans/generate',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    )

  },

  getSavedPlans() {

    return request<SavedPlan[]>('/saved-plans')

  },

  savePlan(name: string, payload: PlanRequest) {

    return request<SavedPlan>(
      '/saved-plans',
      {
        method: 'POST',
        body: JSON.stringify({
          name,
          request: payload,
        }),
      }
    )

  },

  updatePlan(
    id: string,
    name: string,
    payload?: PlanRequest
  ) {

    return request<SavedPlan>(
      `/saved-plans/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          name,
          request: payload,
        }),
      }
    )

  },

  deletePlan(id: string) {

    return request<void>(
      `/saved-plans/${id}`,
      {
        method: 'DELETE',
      }
    )

  },

  getDegreePrograms(signal?: AbortSignal) {

    return request<DegreeProgram[]>(
      '/degrees',
      { signal }
    )

  },

  getDegreeProgram(
    id: string,
    signal?: AbortSignal
  ) {

    return request<DegreeProgram>(
      `/degrees/${encodeURIComponent(id)}`,
      { signal }
    )

  },

  auditDegree(
    id: string,
    completedCourses: string[],
    signal?: AbortSignal
  ) {

    return request<DegreeAudit>(
      `/degrees/${encodeURIComponent(id)}/audit`,
      {
        method: 'POST',
        signal,
        body: JSON.stringify({
          completed_courses: completedCourses,
        }),
      }
    )

  },

  generateDegreePlan(
    programId: string,
    payload: DegreePlanRequest
  ) {

    return request<DegreePlanResponse>(
      `/degrees/${encodeURIComponent(programId)}/plan`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    )

  },

}
