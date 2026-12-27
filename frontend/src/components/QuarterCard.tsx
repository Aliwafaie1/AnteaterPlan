
import { CalendarDays, BookOpen } from 'lucide-react'
import type { QuarterPlan } from '../types'

interface QuarterCardProps {
  quarter: QuarterPlan
  maxUnits: number
}

export default function QuarterCard({
  quarter,
  maxUnits,
}: QuarterCardProps) {

  const utilization = Math.min(
    (quarter.total_units / maxUnits) * 100,
    100
  )

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">

      <div className="mb-4 flex items-center justify-between">

        <div className="flex items-center gap-2">

          <CalendarDays
            size={19}
            className="text-uci-light-blue"
          />

          <h3 className="font-bold text-uci-blue">
            {quarter.quarter} {quarter.year}
          </h3>

        </div>

        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-uci-blue">
          {quarter.total_units} / {maxUnits} units
        </span>

      </div>

      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-slate-100">

        <div
          className="h-full rounded-full bg-uci-light-blue transition-all"
          style={{ width: `${utilization}%` }}
        />

      </div>

      <div className="space-y-3">

        {quarter.courses.map(course => (

          <div
            key={course.code}
            className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3"
          >

            <BookOpen
              size={18}
              className="shrink-0 text-uci-light-blue"
            />

            <div className="min-w-0 flex-1">

              <p className="text-sm font-semibold text-uci-blue">
                {course.code}
              </p>

              <p className="text-xs text-slate-500">
                {course.title}
              </p>

            </div>

            <span className="shrink-0 text-xs text-slate-500">
              {course.units} units
            </span>

          </div>

        ))}

        {quarter.courses.length === 0 && (
          <p className="rounded-lg bg-slate-50 p-4 text-center text-sm text-slate-500">
            No eligible courses scheduled this quarter.
          </p>
        )}

      </div>

    </div>
  )
}
