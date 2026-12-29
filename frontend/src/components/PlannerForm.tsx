
import { Sparkles } from 'lucide-react'

import CourseSelector from './CourseSelector'

import type {
  Course,
  PlanRequest,
  Quarter,
} from '../types'


interface PlannerFormProps {
  courses: Course[]
  settings: PlanRequest
  onChange: (settings: PlanRequest) => void
  onGenerate: () => void
  loading: boolean
  generateLabel?: string
}


export default function PlannerForm({
  courses,
  settings,
  onChange,
  onGenerate,
  loading,
  generateLabel = 'Generate academic plan',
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


  return (

    <form
      onSubmit={event => {
        event.preventDefault()
        onGenerate()
      }}
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-5"
    >

      <div>

        <h2 className="font-bold text-uci-blue">
          Planning preferences
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Customize your academic schedule.
        </p>

      </div>


      <fieldset
        disabled={loading}
        className="space-y-5 disabled:opacity-60"
      >

        <div className="space-y-2">

          <h3 className="text-sm font-semibold text-slate-700">
            Completed courses
          </h3>

          <p className="text-xs text-slate-500">
            Select the courses you have already completed.
          </p>

          <CourseSelector
            courses={courses}
            selected={settings.completed_courses}
            onChange={selected =>
              update('completed_courses', selected)
            }
          />

        </div>


        <div className="grid grid-cols-2 gap-3">

          <div className="space-y-2">

            <label
              htmlFor="start-quarter"
              className="text-sm font-medium text-slate-700"
            >
              Start quarter
            </label>

            <select
              id="start-quarter"
              value={settings.start_quarter}
              onChange={event =>
                update(
                  'start_quarter',
                  event.target.value as Quarter
                )
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-uci-light-blue"
            >

              <option value="Fall">Fall</option>
              <option value="Winter">Winter</option>
              <option value="Spring">Spring</option>

            </select>

          </div>


          <div className="space-y-2">

            <label
              htmlFor="start-year"
              className="text-sm font-medium text-slate-700"
            >
              Start year
            </label>

            <input
              id="start-year"
              type="number"
              min={2020}
              max={2100}
              required
              value={settings.start_year}
              onChange={event =>
                update(
                  'start_year',
                  Number(event.target.value)
                )
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-uci-light-blue"
            />

          </div>

        </div>


        <div className="space-y-3">

          <div className="flex items-center justify-between">

            <label
              htmlFor="max-units"
              className="text-sm font-medium text-slate-700"
            >
              Maximum units per quarter
            </label>

            <span className="rounded-lg bg-blue-50 px-2 py-1 text-sm font-semibold text-uci-blue">
              {settings.max_units}
            </span>

          </div>

          <input
            id="max-units"
            type="range"
            min={1}
            max={28}
            step={1}
            value={settings.max_units}
            onChange={event =>
              update(
                'max_units',
                Number(event.target.value)
              )
            }
            className="w-full cursor-pointer accent-uci-light-blue"
          />

          <div className="flex justify-between text-xs text-slate-400">

            <span>1 unit</span>

            <span>28 units</span>

          </div>

        </div>


        <div className="space-y-2">

          <label
            htmlFor="max-quarters"
            className="text-sm font-medium text-slate-700"
          >
            Maximum quarters
          </label>

          <input
            id="max-quarters"
            type="number"
            min={1}
            max={24}
            required
            value={settings.max_quarters}
            onChange={event =>
              update(
                'max_quarters',
                Number(event.target.value)
              )
            }
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-uci-light-blue"
          />

          <p className="text-xs text-slate-400">
            Maximum number of quarters the scheduler can use.
          </p>

        </div>

      </fieldset>


      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-uci-blue px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-uci-light-blue disabled:cursor-not-allowed disabled:opacity-60"
      >

        <Sparkles size={18} />

        {loading ? 'Generating...' : generateLabel}

      </button>

    </form>

  )

}
