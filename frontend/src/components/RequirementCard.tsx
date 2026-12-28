
import {
  CheckCircle2,
  Circle,
  Clock,
} from 'lucide-react'

import type { RequirementAudit } from '../types'

interface RequirementCardProps {
  requirement: RequirementAudit
}

export default function RequirementCard({
  requirement,
}: RequirementCardProps) {

  const completed = Math.min(
    requirement.completed_courses.length,
    requirement.minimum_courses
  )

  const percentage =
    (completed / requirement.minimum_courses) * 100

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">

      <div className="mb-3 flex items-center gap-2">

        {requirement.is_satisfied ? (

          <CheckCircle2
            size={20}
            className="shrink-0 text-green-600"
          />

        ) : (

          <Clock
            size={20}
            className="shrink-0 text-amber-500"
          />

        )}

        <h3 className="flex-1 text-sm font-semibold text-uci-blue">
          {requirement.name}
        </h3>

        <span className="text-xs font-medium text-slate-500">
          {completed}/{requirement.minimum_courses}
        </span>

      </div>

      <div
        role="progressbar"
        aria-label={requirement.name}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        className="mb-4 h-1.5 overflow-hidden rounded-full bg-slate-100"
      >

        <div
          className={`h-full rounded-full transition-all ${
            requirement.is_satisfied
              ? 'bg-green-500'
              : 'bg-uci-light-blue'
          }`}
          style={{ width: `${percentage}%` }}
        />

      </div>

      <div className="space-y-2">

        {requirement.completed_courses.map(code => (

          <div
            key={code}
            className="flex items-center gap-2 text-sm"
          >

            <CheckCircle2
              size={15}
              className="text-green-600"
            />

            <span className="text-slate-600">
              {code}
            </span>

          </div>

        ))}

        {!requirement.is_satisfied &&
          requirement.remaining_options.map(code => (

            <div
              key={code}
              className="flex items-center gap-2 text-sm"
            >

              <Circle
                size={15}
                className="text-slate-300"
              />

              <span className="text-slate-500">
                {code}
              </span>

            </div>

          ))}

      </div>

      <p className={`mt-4 text-xs font-medium ${
        requirement.is_satisfied
          ? 'text-green-700'
          : 'text-slate-500'
      }`}>

        {requirement.is_satisfied
          ? 'Requirement satisfied'
          : `Complete ${requirement.remaining_count} more course(s) from the available options.`}

      </p>

    </div>
  )
}