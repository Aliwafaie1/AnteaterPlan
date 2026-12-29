
import {
  GraduationCap,
  CheckCircle2,
  LoaderCircle,
} from 'lucide-react'

import RequirementCard from './RequirementCard'

import { useDegreeAudit } from '../hooks/useDegreeAudit'


interface DegreeProgressProps {
  programId: string
  completedCourses: string[]
}


export default function DegreeProgress({
  programId,
  completedCourses,
}: DegreeProgressProps) {

  const { audit, error, loading } = useDegreeAudit(
    programId,
    completedCourses
  )

  if (!programId) {
    return null
  }

  return (

    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5">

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
            Track your academic requirements
          </p>

        </div>

      </div>


      {loading && (

        <div
          role="status"
          className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500"
        >

          <LoaderCircle
            size={20}
            className="animate-spin text-uci-light-blue"
          />

          Evaluating degree requirements...

        </div>

      )}


      {error && (

        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >

          {error}

        </div>

      )}


      {audit && !loading && !error && (

        <>

          <div className="space-y-1">

            <h3 className="font-semibold text-uci-blue">
              {audit.program_name}
            </h3>

            <p className="text-sm text-slate-500">
              {audit.specialization}
            </p>

            <p className="text-xs text-slate-400">
              Catalog: {audit.catalog_year}
            </p>

          </div>


          <div className="space-y-3 rounded-xl bg-slate-50 p-4">

            <div className="flex items-center justify-between">

              <span className="text-sm font-medium text-slate-600">
                Overall modeled progress
              </span>

              <span className="text-2xl font-bold text-uci-blue">
                {audit.progress_percentage.toFixed(1)}%
              </span>

            </div>

            <div
              role="progressbar"
              aria-label="Degree requirement progress"
              aria-valuenow={audit.progress_percentage}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-3 overflow-hidden rounded-full bg-slate-200"
            >

              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  audit.is_complete
                    ? 'bg-green-500'
                    : 'bg-uci-light-blue'
                }`}
                style={{
                  width: `${audit.progress_percentage}%`,
                }}
              />

            </div>

            <p className="text-xs text-slate-500">

              {audit.satisfied_requirements} of{' '}
              {audit.total_requirements} requirement groups satisfied

            </p>

          </div>


          {audit.is_complete && (

            <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm font-medium text-green-700">

              <CheckCircle2
                size={20}
                className="shrink-0"
              />

              All modeled degree requirements satisfied.

            </div>

          )}


          <div className="space-y-3">

            <h3 className="text-sm font-semibold text-uci-blue">
              Degree requirements
            </h3>

            <div className="grid gap-3 sm:grid-cols-2">

              {audit.requirements.map(requirement => (

                <RequirementCard
                  key={requirement.id}
                  requirement={requirement}
                />

              ))}

            </div>

          </div>

        </>

      )}


      <p className="text-xs leading-relaxed text-slate-400">

        Degree progress is calculated using modeled requirement
        groups, not total graduation credits. The current
        academic catalog is partial and does not represent
        official graduation eligibility.

      </p>

    </section>

  )

}
