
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

import {
  getLocalPlans,
  saveLocalPlan,
  updateLocalPlan,
  deleteLocalPlan,
} from '../utils/localPlans'


const API_URL = (
  import.meta.env.VITE_API_URL ||
  'http://127.0.0.1:8000/api/v1'
).replace(/\/+$/, '')


interface PublicConfig {
  saved_plans_enabled: boolean
}


async function request<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    },
  )

  if (!response.ok) {

    const body = await response
      .json()
      .catch(() => null)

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


let configPromise:
  Promise<PublicConfig> | undefined


function getPublicConfig(): Promise<PublicConfig> {

  if (!configPromise) {

    configPromise = request<PublicConfig>(
      '/config',
    ).catch(error => {

      configPromise = undefined

      throw error

    })

  }

  return configPromise

}


async function usesServerStorage(): Promise<boolean> {

  const config = await getPublicConfig()

  return config.saved_plans_enabled === true

}


function generatePlan(
  payload: PlanRequest,
): Promise<AcademicPlan> {

  return request<AcademicPlan>(
    '/plans/generate',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )

}


export const api = {

  getConfig() {

    return getPublicConfig()

  },


  getCourses(query = '') {

    return request<Course[]>(
      `/courses?q=${encodeURIComponent(query)}`,
    )

  },


  generatePlan,


  async getSavedPlans(): Promise<SavedPlan[]> {

    if (await usesServerStorage()) {

      return request<SavedPlan[]>(
        '/saved-plans',
      )

    }

    return getLocalPlans()

  },


  async savePlan(
    name: string,
    payload: PlanRequest,
  ): Promise<SavedPlan> {

    if (await usesServerStorage()) {

      return request<SavedPlan>(
        '/saved-plans',
        {
          method: 'POST',
          body: JSON.stringify({
            name,
            request: payload,
          }),
        },
      )

    }

    const plan = await generatePlan(
      payload,
    )

    return saveLocalPlan(
      name,
      payload,
      plan,
    )

  },


  async updatePlan(
    id: string,
    name: string,
    payload?: PlanRequest,
  ): Promise<SavedPlan> {

    if (await usesServerStorage()) {

      return request<SavedPlan>(
        `/saved-plans/${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            name,
            request: payload,
          }),
        },
      )

    }

    const plan = payload
      ? await generatePlan(payload)
      : undefined

    return updateLocalPlan(
      id,
      name,
      payload,
      plan,
    )

  },


  async deletePlan(id: string): Promise<void> {

    if (await usesServerStorage()) {

      return request<void>(
        `/saved-plans/${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
        },
      )

    }

    deleteLocalPlan(id)

  },


  getDegreePrograms(signal?: AbortSignal) {

    return request<DegreeProgram[]>(
      '/degrees',
      { signal },
    )

  },


  getDegreeProgram(
    id: string,
    signal?: AbortSignal,
  ) {

    return request<DegreeProgram>(
      `/degrees/${encodeURIComponent(id)}`,
      { signal },
    )

  },


  auditDegree(
    id: string,
    completedCourses: string[],
    signal?: AbortSignal,
  ) {

    return request<DegreeAudit>(
      `/degrees/${encodeURIComponent(id)}/audit`,
      {
        method: 'POST',
        signal,
        body: JSON.stringify({
          completed_courses: completedCourses,
        }),
      },
    )

  },


  generateDegreePlan(
    programId: string,
    payload: DegreePlanRequest,
  ) {

    return request<DegreePlanResponse>(
      `/degrees/${encodeURIComponent(programId)}/plan`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    )

  },

}
