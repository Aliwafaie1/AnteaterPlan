
import {
  CalendarDays,
  BookOpen,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react'

import QuarterCard from './QuarterCard'
import type { AcademicPlan } from '../types'

interface PlanResultsProps {
  plan: AcademicPlan
  maxUnits: number
}

export default function PlanResults({
  plan,
  maxUnits,
}: PlanResultsProps) {

  return (
    <section className="space-y-5">

      <h2 className="text-xl font-bold text-uci-blue">
        Your academic plan
      </h2>

      <div className="grid grid-cols-3 gap-3">

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <BookOpen
            size={20}
            className="mb-2 text-uci-light-blue"
          />

          <p className="text-2xl font-bold">
            {plan.total_units}
          </p>

          <p className="text-xs text-slate-500">
            Planned units
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <CalendarDays
            size={20}
            className="mb-2 text-uci-light-blue"
          />

          <p className="text-2xl font-bold">
            {plan.quarters.length}
          </p>

          <p className="text-xs text-slate-500">
            Quarters
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <AlertTriangle
            size={20}
            className="mb-2 text-amber-500"
          />

          <p className="text-2xl font-bold">
            {plan.unscheduled_courses.length}
          </p>

          <p className="text-xs text-slate-500">
            Unscheduled
          </p>
        </div>

      </div>

      {plan.is_complete ? (

        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">

          <CheckCircle2 size={20} />

          All selected and required courses scheduled.

        </div>

      ) : (

        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">

          <div className="mb-2 flex items-center gap-2 font-semibold">
            <AlertTriangle size={18} />
            Some courses could not be scheduled
          </div>

          <p>
            {plan.unscheduled_courses.join(', ')}
          </p>

          <p className="mt-2 text-xs">
            Review your prerequisites, unit limits,
            or maximum number of quarters.
          </p>

        </div>

      )}

      {plan.quarters.map(quarter => (

        <QuarterCard
          key={`${quarter.quarter}-${quarter.year}`}
          quarter={quarter}
          maxUnits={maxUnits}
        />

      ))}

    </section>
  )
}
