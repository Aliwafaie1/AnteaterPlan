
import { Sparkles } from 'lucide-react'

import CourseSelector from './CourseSelector'
import type { Course, PlanRequest, Quarter } from '../types'

interface PlannerFormProps {
  courses: Course[]
  settings: PlanRequest
  onChange: (settings: PlanRequest) => void
  onGenerate: () => void
  loading: boolean
}

export default function PlannerForm({
  courses,
  settings,
  onChange,
  onGenerate,
  loading,
}: PlannerFormProps) {

  function update<K extends keyof PlanRequest>(
    key: K,
    value: PlanRequest[K]
  ) {
    onChange({
      ...settings,
      [key]: value,
    })
  }

  const inputClass =
    'mt-1 w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm outline-none focus:border-uci-light-blue'

  return (
    <form
      onSubmit={e => {
        e.preventDefault()
        onGenerate()
      }}
      className="space-y-6 rounded-xl border border-slate-200 bg-white p-5"
    >

      <div>
        <h2 className="text-lg font-bold text-uci-blue">
          Planning settings
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Configure your academic preferences.
        </p>
      </div>

      <CourseSelector
        courses={courses}
        selected={settings.completed_courses}
        onChange={value =>
          update('completed_courses', value)
        }
      />

      <div className="grid grid-cols-2 gap-3">

        <label className="text-sm font-medium">
          Start quarter

          <select
            value={settings.start_quarter}
            onChange={e =>
              update('start_quarter', e.target.value as Quarter)
            }
            className={inputClass}
          >
            <option>Fall</option>
            <option>Winter</option>
            <option>Spring</option>
          </select>

        </label>

        <label className="text-sm font-medium">
          Start year

          <input
            type="number"
            required
            min={2020}
            max={2100}
            value={settings.start_year}
            onChange={e =>
              update('start_year', Number(e.target.value))
            }
            className={inputClass}
          />

        </label>

      </div>

      <div>

        <label className="flex justify-between text-sm font-medium">
          Maximum units

          <span className="text-uci-light-blue">
            {settings.max_units} units
          </span>
        </label>

        <input
          type="range"
          min={1}
          max={28}
          value={settings.max_units}
          aria-label="Maximum units per quarter"
          onChange={e =>
            update('max_units', Number(e.target.value))
          }
          className="mt-3 w-full accent-uci-blue"
        />

        <div className="flex justify-between text-xs text-slate-400">
          <span>1 unit</span>
          <span>28 units</span>
        </div>

      </div>

      <label className="block text-sm font-medium">
        Maximum quarters

        <input
          type="number"
          required
          min={1}
          max={24}
          value={settings.max_quarters}
          onChange={e =>
            update('max_quarters', Number(e.target.value))
          }
          className={inputClass}
        />

      </label>

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-uci-blue px-4 py-3 text-sm font-semibold text-white transition hover:bg-uci-light-blue disabled:opacity-50"
      >

        <Sparkles size={18} />

        {loading ? 'Generating...' : 'Generate academic plan'}

      </button>

    </form>
  )
}
