
import {
  BookOpen,
  GraduationCap,
  CheckCircle2,
} from 'lucide-react'

import type { PlanningMode } from '../types'

interface PlanningModeSelectorProps {
  mode: PlanningMode
  onChange: (mode: PlanningMode) => void
  disabled?: boolean
}

export default function PlanningModeSelector({
  mode,
  onChange,
  disabled = false,
}: PlanningModeSelectorProps) {

  const options = [
    {
      id: 'degree' as const,
      title: 'Intelligent Degree Plan',
      description:
        'Automatically select courses based on outstanding degree requirements.',
      icon: GraduationCap,
    },
    {
      id: 'catalog' as const,
      title: 'Course Catalog Plan',
      description:
        'Schedule all remaining courses in the available catalog.',
      icon: BookOpen,
    },
  ]

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">

      <h2 className="font-bold text-uci-blue">
        Planning mode
      </h2>

      {options.map(option => {

        const Icon = option.icon

        const selected = mode === option.id

        return (
          <button
            key={option.id}
            type="button"
            disabled={disabled}
            aria-pressed={selected}
            onClick={() => onChange(option.id)}
            className={`w-full rounded-xl border p-4 text-left transition-all disabled:opacity-60 ${
              selected
                ? 'border-uci-light-blue bg-blue-50'
                : 'border-slate-200 hover:border-slate-400'
            }`}
          >

            <div className="flex items-start gap-3">

              <Icon
                size={22}
                className="shrink-0 text-uci-light-blue"
              />

              <div className="flex-1">

                <p className="text-sm font-semibold text-uci-blue">
                  {option.title}
                </p>

                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {option.description}
                </p>

              </div>

              {selected && (
                <CheckCircle2
                  size={18}
                  className="shrink-0 text-uci-light-blue"
                />
              )}

            </div>

          </button>
        )

      })}

    </section>
  )
}