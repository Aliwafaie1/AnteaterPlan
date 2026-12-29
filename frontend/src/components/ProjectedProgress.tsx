
import {
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  BookOpen,
} from 'lucide-react'

import type { DegreePlanResponse } from '../types'

interface ProjectedProgressProps {
  result: DegreePlanResponse
}

export default function ProjectedProgress({
  result,
}: ProjectedProgressProps) {

  const current = result.current_audit

  const projected = result.projected_audit

  const improvement =
    projected.progress_percentage -
    current.progress_percentage

  const newlySatisfied = projected.requirements.filter(
    requirement =>
      requirement.is_satisfied &&
      !current.requirements.some(
        previous =>
          previous.id === requirement.id &&
          previous.is_satisfied
      )
  )

  return (
    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5">

      <div className="flex items-center gap-3">

        <div className="rounded-xl bg-blue-50 p-3">

          <TrendingUp
            size={24}
            className="text-uci-light-blue"
          />

        </div>

        <div>

          <h2 className="font-bold text-uci-blue">
            Projected degree progress
          </h2>

          <p className="text-xs text-slate-500">
            Estimated impact of completing this academic plan
          </p>

        </div>

      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">

        <div className="rounded-xl bg-slate-50 p-4">

          <p className="text-xs text-slate-500">
            Current progress
          </p>

          <p className="mt-1 text-2xl font-bold text-uci-blue">
            {current.progress_percentage.toFixed(1)}%
          </p>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">

            <div
              className="h-full rounded-full bg-uci-light-blue"
              style={{
                width: `${current.progress_percentage}%`,
              }}
            />

          </div>

          <p className="mt-2 text-xs text-slate-500">
            {current.satisfied_requirements} of{' '}
            {current.total_requirements} groups
          </p>

        </div>

        <ArrowRight
          size={20}
          className="text-slate-400"
        />

        <div className="rounded-xl bg-green-50 p-4">

          <p className="text-xs text-green-700">
            Projected progress
          </p>

          <p className="mt-1 text-2xl font-bold text-green-700">
            {projected.progress_percentage.toFixed(1)}%
          </p>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-green-100">

            <div
              className="h-full rounded-full bg-green-500"
              style={{
                width: `${projected.progress_percentage}%`,
              }}
            />

          </div>

          <p className="mt-2 text-xs text-green-700">
            {projected.satisfied_requirements} of{' '}
            {projected.total_requirements} groups
          </p>

        </div>

      </div>

      <div className="rounded-lg bg-blue-50 p-3 text-sm font-medium text-uci-blue">

        +{improvement.toFixed(1)} percentage points
        in modeled degree progress

      </div>

      {newlySatisfied.length > 0 && (

        <div className="space-y-2">

          <h3 className="text-sm font-semibold text-uci-blue">
            Newly satisfied requirements
          </h3>

          {newlySatisfied.map(requirement => (

            <div
              key={requirement.id}
              className="flex items-center gap-2 text-sm text-slate-600"
            >

              <CheckCircle2
                size={17}
                className="text-green-600"
              />

              {requirement.name}

            </div>

          ))}

        </div>

      )}

      <div className="space-y-2">

        <h3 className="text-sm font-semibold text-uci-blue">
          Automatically selected courses
        </h3>

        <div className="flex flex-wrap gap-2">

          {result.target_courses.map(code => (

            <span
              key={code}
              className="flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600"
            >

              <BookOpen size={13} />

              {code}

            </span>

          ))}

          {result.target_courses.length === 0 && (

            <p className="text-sm text-slate-500">
              No additional courses required.
            </p>

          )}

        </div>

      </div>

      {projected.is_complete && (

        <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700">

          <CheckCircle2 size={20} />

          All modeled degree requirements satisfied
          after completing this plan.

        </div>

      )}

      <p className="text-xs text-slate-400">
        Projection assumes successful completion of scheduled
        courses and is based on partial demonstration requirements.
      </p>

    </section>
  )
}