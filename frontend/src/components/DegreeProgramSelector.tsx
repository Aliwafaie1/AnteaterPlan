
import { GraduationCap } from 'lucide-react'

import type { DegreeProgram } from '../types'

interface DegreeProgramSelectorProps {
  programs: DegreeProgram[]
  selectedProgram: string
  onChange: (programId: string) => void
  disabled?: boolean
}

export default function DegreeProgramSelector({
  programs,
  selectedProgram,
  onChange,
  disabled = false,
}: DegreeProgramSelectorProps) {

  const program = programs.find(
    item => item.id === selectedProgram
  )

  return (

    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">

      <div className="flex items-center gap-2">

        <GraduationCap
          size={22}
          className="text-uci-light-blue"
        />

        <h2 className="font-bold text-uci-blue">
          Degree program
        </h2>

      </div>

      <div className="space-y-2">

        <label
          htmlFor="degree-program"
          className="text-sm font-medium text-slate-700"
        >
          Select your program
        </label>

        <select
          id="degree-program"
          value={selectedProgram}
          disabled={disabled || programs.length === 0}
          onChange={event =>
            onChange(event.target.value)
          }
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-uci-light-blue disabled:opacity-60"
        >

          {programs.length === 0 && (
            <option value="">
              No programs available
            </option>
          )}

          {programs.map(item => (

            <option
              key={item.id}
              value={item.id}
            >
              {item.name} — {item.specialization}
            </option>

          ))}

        </select>

      </div>

      {program && (

        <div className="space-y-3 rounded-lg bg-slate-50 p-3">

          <div>

            <p className="text-xs text-slate-500">
              Specialization
            </p>

            <p className="text-sm font-medium text-uci-blue">
              {program.specialization}
            </p>

          </div>

          <div>

            <p className="text-xs text-slate-500">
              Catalog year
            </p>

            <p className="text-sm font-medium text-uci-blue">
              {program.catalog_year}
            </p>

          </div>

          <div>

            <p className="text-xs text-slate-500">
              Modeled requirement groups
            </p>

            <p className="text-sm font-medium text-uci-blue">
              {program.requirements.length}
            </p>

          </div>

        </div>

      )}

      <p className="text-xs leading-relaxed text-slate-400">
        Select the curriculum that applies to your
        academic requirements.
      </p>

    </section>

  )

}
