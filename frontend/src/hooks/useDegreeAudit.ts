
import { useEffect, useState } from 'react'

import { api } from '../api/client'

import type { DegreeAudit } from '../types'

interface AuditState {
  key: string
  audit: DegreeAudit | null
  error: string
}

export function useDegreeAudit(
  programId: string,
  completedCourses: string[]
) {

  const courseKey = JSON.stringify(
    [...new Set(completedCourses)].sort()
  )

  const requestKey = JSON.stringify([
    programId,
    courseKey,
  ])

  const [state, setState] = useState<AuditState>({
    key: '',
    audit: null,
    error: '',
  })

  useEffect(() => {

    if (!programId) return

    const controller = new AbortController()

    const courses = JSON.parse(courseKey) as string[]

    const timeout = window.setTimeout(async () => {

      try {

        const result = await api.auditDegree(
          programId,
          courses,
          controller.signal
        )

        if (!controller.signal.aborted) {

          setState({
            key: requestKey,
            audit: result,
            error: '',
          })

        }

      } catch (error) {

        if (!controller.signal.aborted) {

          setState({
            key: requestKey,
            audit: null,
            error:
              error instanceof Error
                ? error.message
                : 'Unable to evaluate degree progress.',
          })

        }

      }

    }, 250)

    return () => {

      window.clearTimeout(timeout)
      controller.abort()

    }

  }, [programId, courseKey, requestKey])

  const isCurrent = state.key === requestKey

  return {
    audit: isCurrent ? state.audit : null,
    error: isCurrent ? state.error : '',
    loading: Boolean(programId) && !isCurrent,
  }

}