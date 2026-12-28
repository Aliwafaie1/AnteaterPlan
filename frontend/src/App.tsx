
import { useEffect, useState } from 'react'
import { GraduationCap } from 'lucide-react'

import Header from './components/Header'
import PlannerForm from './components/PlannerForm'
import PlanResults from './components/PlanResults'
import SavedPlans from './components/SavedPlans'
import SavePlanForm from './components/SavePlanForm'

import { api } from './api/client'
import DegreeProgress from './components/DegreeProgress'
import type {
  Course,
  PlanRequest,
  AcademicPlan,
  SavedPlan,
} from './types'

const initialSettings: PlanRequest = {
  completed_courses: [],
  start_quarter: 'Fall',
  start_year: 2027,
  max_units: 16,
  max_quarters: 12,
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'An unexpected error occurred.'
}

export default function App() {

  const [courses, setCourses] = useState<Course[]>([])

  const [settings, setSettings] =
    useState<PlanRequest>(initialSettings)

  const [plan, setPlan] =
    useState<AcademicPlan | null>(null)

  const [generatedSettings, setGeneratedSettings] =
    useState<PlanRequest | null>(null)

  const [savedPlans, setSavedPlans] =
    useState<SavedPlan[]>([])

  const [catalogLoading, setCatalogLoading] =
    useState(true)

  const [generating, setGenerating] =
    useState(false)

  const [saving, setSaving] =
    useState(false)

  const [mutating, setMutating] =
    useState(false)

  const [catalogError, setCatalogError] =
    useState('')

  const [error, setError] =
    useState('')

  const [message, setMessage] =
    useState('')

  useEffect(() => {

    api.getCourses()
      .then(setCourses)
      .catch(err => {
        setCatalogError(getErrorMessage(err))
      })
      .finally(() => {
        setCatalogLoading(false)
      })

    api.getSavedPlans()
      .then(setSavedPlans)
      .catch(err => {
        setError(
          `Unable to load saved plans: ${getErrorMessage(err)}`
        )
      })

  }, [])

  const settingsChanged =
    generatedSettings !== null &&
    JSON.stringify(settings) !==
      JSON.stringify(generatedSettings)

  const busy = generating || saving || mutating

  async function handleGenerate() {

    if (busy) return

    setGenerating(true)
    setError('')
    setMessage('')

    const submittedSettings = settings

    try {

      const result = await api.generatePlan(
        submittedSettings
      )

      setPlan(result)
      setGeneratedSettings(submittedSettings)

    } catch (err) {

      setError(getErrorMessage(err))

    } finally {

      setGenerating(false)

    }

  }

  async function handleSave(
    name: string
  ): Promise<boolean> {

    if (!generatedSettings || settingsChanged || busy) {
      return false
    }

    setSaving(true)
    setError('')
    setMessage('')

    try {

      const saved = await api.savePlan(
        name,
        generatedSettings
      )

      setSavedPlans(previous => [
        saved,
        ...previous,
      ])

      setMessage(`"${saved.name}" saved successfully.`)

      return true

    } catch (err) {

      setError(getErrorMessage(err))

      return false

    } finally {

      setSaving(false)

    }

  }

  function handleLoad(saved: SavedPlan) {

    if (busy) return

    setSettings(saved.request_data)
    setGeneratedSettings(saved.request_data)
    setPlan(saved.plan_data)

    setError('')
    setMessage(`Loaded "${saved.name}".`)

  }

  async function handleRename(
    id: string,
    name: string
  ) {

    if (busy) return

    if (name.length > 120) {
      setError('Plan names cannot exceed 120 characters.')
      return
    }

    setMutating(true)
    setError('')
    setMessage('')

    try {

      const updated = await api.updatePlan(id, name)

      setSavedPlans(previous =>
        previous.map(saved =>
          saved.id === id ? updated : saved
        )
      )

      setMessage('Plan renamed successfully.')

    } catch (err) {

      setError(getErrorMessage(err))

    } finally {

      setMutating(false)

    }

  }

  async function handleDelete(id: string) {

    if (busy) return

    setMutating(true)
    setError('')
    setMessage('')

    try {

      await api.deletePlan(id)

      setSavedPlans(previous =>
        previous.filter(saved => saved.id !== id)
      )

      setMessage('Plan deleted successfully.')

    } catch (err) {

      setError(getErrorMessage(err))

    } finally {

      setMutating(false)

    }

  }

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

            <aside className="space-y-5">

              <PlannerForm
                courses={courses}
                settings={settings}
                onChange={setSettings}
                onGenerate={handleGenerate}
                loading={busy}
              />

              <SavedPlans
                plans={savedPlans}
                onLoad={handleLoad}
                onDelete={handleDelete}
                onRename={handleRename}
                busy={busy}
              />

            </aside>

            <div className="space-y-4">
              
              <DegreeProgress
                completedCourses={settings.completed_courses}
              />

              {error && (
                <div
                  role="alert"
                  className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              {message && (
                <div
                  role="status"
                  className="rounded-lg bg-green-50 p-4 text-sm text-green-700"
                >
                  {message}
                </div>
              )}

              {settingsChanged && (
                <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                  Settings have changed. Generate a new
                  plan to apply them.
                </div>
              )}

              {plan && generatedSettings ? (

                <>

                  <SavePlanForm
                    onSave={handleSave}
                    disabled={settingsChanged || busy}
                    saving={saving}
                  />

                  <PlanResults
                    plan={plan}
                    maxUnits={generatedSettings.max_units}
                  />

                </>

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
