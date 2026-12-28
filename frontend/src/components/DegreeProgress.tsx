
import {
  GraduationCap,
  CheckCircle2,
  LoaderCircle,
} from 'lucide-react'

import { useDegreeAudit } from '../hooks/useDegreeAudit'

import RequirementCard from './RequirementCard'

interface DegreeProgressProps {
  completedCourses: string[]
}

const PROGRAM_ID = 'cs-intelligent-systems'

export default function DegreeProgress({
  completedCourses,
}: DegreeProgressProps) {

  const { audit, loading, error } = useDegreeAudit(
    PROGRAM_ID,
    completedCourses
  )

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">

      <div className="flex items-center gap-3">

        <div className="rounded-xl bg-blue-50 p-3">

          <GraduationCap
            size={24}
            className="text-uci-light-blue"
          />

        </div>

        <div>

          <h2 className="font-bold text-uci-blue">
            Degree progress
          </h2>

          <p className="text-xs text-slate-500">
            Computer Science — Intelligent Systems
          </p>

        </div>

      </div>

      <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
        Partial demonstration requirements.
        Not an official graduation eligibility audit.
      </p>

      {loading && (

        <div
          role="status"
          className="flex items-center gap-2 py-4 text-sm text-slate-500"
        >

          <LoaderCircle
            size={18}
            className="animate-spin"
          />

          Evaluating degree progress...

        </div>

      )}

      {error && (

        <div
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>

      )}

      {audit && (

        <>

          <div className="rounded-xl bg-slate-50 p-4">

            <div className="flex items-end justify-between">

              <div>

                <p className="text-3xl font-bold text-uci-blue">
                  {audit.progress_percentage.toFixed(1)}%
                </p>

                <p className="text-xs text-slate-500">
                  Requirement groups satisfied
                </p>

              </div>

              <span className="text-sm font-semibold text-uci-light-blue">
                {audit.satisfied_requirements}
                {' / '}
                {audit.total_requirements}
              </span>

            </div>

            <div
              role="progressbar"
              aria-label="Requirement groups satisfied"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={audit.progress_percentage}
              className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200"
            >

              <div
                className="h-full rounded-full bg-uci-light-blue transition-all"
                style={{
                  width: `${audit.progress_percentage}%`,
                }}
              />

            </div>

          </div>

          {audit.is_complete && (

            <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">

              <CheckCircle2 size={20} />

              All modeled requirements satisfied.

            </div>

          )}

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">

            {audit.requirements.map(requirement => (

              <RequirementCard
                key={requirement.id}
                requirement={requirement}
              />

            ))}

          </div>

        </>

      )}

    </section>
  )
}