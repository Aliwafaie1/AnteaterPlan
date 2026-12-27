
import { useEffect, useState } from 'react'
import { GraduationCap } from 'lucide-react'

import Header from './components/Header'
import PlannerForm from './components/PlannerForm'
import PlanResults from './components/PlanResults'

import { api } from './api/client'

import type {
  Course,
  PlanRequest,
  AcademicPlan,
} from './types'

const initialSettings: PlanRequest = {
  completed_courses: [],
  start_quarter: 'Fall',
  start_year: 2027,
  max_units: 16,
  max_quarters: 12,
}

export default function App() {

  const [courses, setCourses] = useState<Course[]>([])

  const [settings, setSettings] =
    useState<PlanRequest>(initialSettings)

  const [plan, setPlan] =
    useState<AcademicPlan | null>(null)

  const [generatedSettings, setGeneratedSettings] =
    useState<PlanRequest | null>(null)

  const [catalogLoading, setCatalogLoading] =
    useState(true)

  const [generating, setGenerating] =
    useState(false)

  const [catalogError, setCatalogError] =
    useState('')

  const [error, setError] =
    useState('')

  useEffect(() => {

    api.getCourses()
      .then(setCourses)
      .catch((err: Error) => {
        setCatalogError(err.message)
      })
      .finally(() => {
        setCatalogLoading(false)
      })

  }, [])

  async function handleGenerate() {

    setGenerating(true)
    setError('')

    const submittedSettings = settings

    try {

      const result = await api.generatePlan(
        submittedSettings
      )

      setPlan(result)
      setGeneratedSettings(submittedSettings)

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to generate plan.'
      )

    } finally {

      setGenerating(false)

    }

  }

  const settingsChanged =
    generatedSettings !== null &&
    JSON.stringify(settings) !==
      JSON.stringify(generatedSettings)

  return (
    <div className="min-h-screen">

      <Header />

      <main className="mx-auto max-w-7xl px-6 py-10">

        <div className="mb-8">

          <p className="mb-2 text-xs font-bold tracking-wider text-uci-light-blue">
            YOUR ACADEMIC WORKSPACE
          </p>

          <h1 className="text-3xl font-bold text-uci-blue sm:text-4xl">
            Plan your path to graduation.
          </h1>

          <p className="mt-3 text-sm text-slate-500">
            Generate prerequisite-aware academic
            schedules at UC Irvine.
          </p>

        </div>

        {catalogLoading ? (

          <p className="text-slate-500">
            Loading course catalog...
          </p>

        ) : catalogError ? (

          <div className="rounded-lg bg-red-50 p-4 text-red-700">
            Unable to load catalog: {catalogError}
          </div>

        ) : (

          <div className="grid items-start gap-6 lg:grid-cols-[340px_1fr]">

            <PlannerForm
              courses={courses}
              settings={settings}
              onChange={setSettings}
              onGenerate={handleGenerate}
              loading={generating}
            />

            <div className="space-y-4">

              {error && (
                <div
                  role="alert"
                  className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              {settingsChanged && (
                <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                  Settings have changed. Generate a new
                  plan to apply them.
                </div>
              )}

              {plan && generatedSettings ? (

                <PlanResults
                  plan={plan}
                  maxUnits={generatedSettings.max_units}
                />

              ) : (

                <div className="flex min-h-96 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">

                  <div className="mb-4 rounded-2xl bg-blue-50 p-5">

                    <GraduationCap
                      size={40}
                      className="text-uci-light-blue"
                    />

                  </div>

                  <h2 className="text-xl font-bold text-uci-blue">
                    Your academic journey starts here
                  </h2>

                  <p className="mt-2 max-w-sm text-sm text-slate-500">
                    Select your completed courses and
                    configure your preferences to generate
                    a personalized academic schedule.
                  </p>

                </div>

              )}

            </div>

          </div>

        )}

        <footer className="mt-10 text-center text-xs text-slate-400">
          AnteaterPlan is an independent academic planning
          tool using a limited demonstration catalog.
          Not an official UCI advising service.
        </footer>

      </main>

    </div>
  )
}
