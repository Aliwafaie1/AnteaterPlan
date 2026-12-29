
import { useEffect, useState } from 'react'

import { GraduationCap } from 'lucide-react'

import Header from './components/Header'
import PlannerForm from './components/PlannerForm'
import PlanResults from './components/PlanResults'
import SavedPlans from './components/SavedPlans'
import SavePlanForm from './components/SavePlanForm'
import DegreeProgress from './components/DegreeProgress'
import PlanningModeSelector from './components/PlanningModeSelector'
import ProjectedProgress from './components/ProjectedProgress'
import DegreeProgramSelector from './components/DegreeProgramSelector'

import { api } from './api/client'

import type {
  Course,
  PlanRequest,
  AcademicPlan,
  SavedPlan,
  PlanningMode,
  DegreePlanResponse,
  DegreeProgram,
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


function normalizeSettings(settings: PlanRequest) {

  return JSON.stringify({
    completed_courses: [
      ...new Set(settings.completed_courses),
    ].sort(),
    start_quarter: settings.start_quarter,
    start_year: settings.start_year,
    max_units: settings.max_units,
    max_quarters: settings.max_quarters,
  })

}


export default function App() {

  const [courses, setCourses] =
    useState<Course[]>([])

  const [programs, setPrograms] =
    useState<DegreeProgram[]>([])

  const [programId, setProgramId] =
    useState('')

  const [generatedProgramId, setGeneratedProgramId] =
    useState('')

  const [programsLoading, setProgramsLoading] =
    useState(true)

  const [programsError, setProgramsError] =
    useState('')

  const [settings, setSettings] =
    useState<PlanRequest>(initialSettings)

  const [mode, setMode] =
    useState<PlanningMode>('degree')

  const [plan, setPlan] =
    useState<AcademicPlan | null>(null)

  const [degreeResult, setDegreeResult] =
    useState<DegreePlanResponse | null>(null)

  const [generatedSettings, setGeneratedSettings] =
    useState<PlanRequest | null>(null)

  const [generatedMode, setGeneratedMode] =
    useState<PlanningMode | null>(null)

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

    let active = true

    const controller = new AbortController()

    api.getCourses()
      .then(result => {
        if (active) setCourses(result)
      })
      .catch(err => {
        if (active) {
          setCatalogError(getErrorMessage(err))
        }
      })
      .finally(() => {
        if (active) setCatalogLoading(false)
      })


    api.getDegreePrograms(controller.signal)
      .then(result => {

        if (!active) return

        setPrograms(result)

        setProgramId(
          result[0]?.id ?? ''
        )

      })
      .catch(err => {

        if (!active) return

        setProgramsError(
          `Unable to load degree programs: ${getErrorMessage(err)}`
        )

      })
      .finally(() => {

        if (active) setProgramsLoading(false)

      })


    api.getSavedPlans()
      .then(result => {

        if (active) setSavedPlans(result)

      })
      .catch(err => {

        if (!active) return

        setError(
          `Unable to load saved plans: ${getErrorMessage(err)}`
        )

      })


    return () => {

      active = false

      controller.abort()

    }

  }, [])


  const settingsChanged =
    generatedSettings !== null &&
    (
      normalizeSettings(settings) !==
        normalizeSettings(generatedSettings) ||
      mode !== generatedMode ||
      programId !== generatedProgramId
    )


  const busy =
    generating ||
    saving ||
    mutating ||
    programsLoading


  async function handleGenerate() {

    if (busy) return

    if (mode === 'degree' && !programId) {

      setError(
        'Please select an available degree program.'
      )

      return

    }

    setGenerating(true)
    setError('')
    setMessage('')


    const submittedSettings = {
      completed_courses: [
        ...settings.completed_courses,
      ],
      start_quarter: settings.start_quarter,
      start_year: settings.start_year,
      max_units: settings.max_units,
      max_quarters: settings.max_quarters,
    }

    const submittedMode = mode

    const submittedProgramId = programId


    try {

      if (submittedMode === 'degree') {

        const result = await api.generateDegreePlan(
          submittedProgramId,
          submittedSettings
        )

        setDegreeResult(result)

        setPlan(result.plan)

        setGeneratedSettings({
          ...submittedSettings,
          program_id: submittedProgramId,
          target_courses: result.target_courses,
        })

      } else {

        const result = await api.generatePlan(
          submittedSettings
        )

        setPlan(result)

        setDegreeResult(null)

        setGeneratedSettings({
          ...submittedSettings,
          program_id: submittedProgramId || null,
          target_courses: null,
        })

      }

      setGeneratedMode(submittedMode)

      setGeneratedProgramId(
        submittedProgramId
      )

    } catch (err) {

      setError(getErrorMessage(err))

    } finally {

      setGenerating(false)

    }

  }


  async function handleSave(
    name: string
  ): Promise<boolean> {

    if (
      !generatedSettings ||
      settingsChanged ||
      busy
    ) {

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

      setMessage(
        `"${saved.name}" saved successfully.`
      )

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

    const loadedMode: PlanningMode =
      saved.request_data.target_courses != null
        ? 'degree'
        : 'catalog'

    const savedProgramId =
      saved.request_data.program_id

    const legacyProgramId =
      'cs-intelligent-systems'

    const loadedProgramId =
      savedProgramId ??
      (
        loadedMode === 'degree'
          ? legacyProgramId
          : programId
      )


    if (
      loadedProgramId &&
      !programs.some(
        program => program.id === loadedProgramId
      )
    ) {

      setError(
        'The degree program associated with this saved plan is unavailable.'
      )

      return

    }


    setProgramId(loadedProgramId)

    setGeneratedProgramId(loadedProgramId)

    setMode(loadedMode)

    setGeneratedMode(loadedMode)

    setSettings(saved.request_data)

    setGeneratedSettings({
      ...saved.request_data,
      program_id: loadedProgramId || null,
    })

    setPlan(saved.plan_data)

    setDegreeResult(null)

    setError('')

    setMessage(
      loadedMode === 'degree'
        ? `Loaded "${saved.name}". Regenerate to refresh degree projections.`
        : `Loaded "${saved.name}".`
    )

  }


  async function handleRename(
    id: string,
    name: string
  ) {

    if (busy) return

    const trimmedName = name.trim()

    if (!trimmedName) {

      setError('Plan names cannot be empty.')

      return

    }

    if (trimmedName.length > 120) {

      setError(
        'Plan names cannot exceed 120 characters.'
      )

      return

    }

    setMutating(true)
    setError('')
    setMessage('')


    try {

      const updated = await api.updatePlan(
        id,
        trimmedName
      )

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

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">

        <div className="mb-8">

          <p className="mb-2 text-sm font-semibold text-uci-light-blue">
            YOUR ACADEMIC ROADMAP
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-uci-blue sm:text-4xl">
            Plan your path forward.
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-500">

            Build prerequisite-aware academic schedules,
            track degree requirements, and explore your
            projected academic progress.

          </p>

        </div>


        {catalogLoading ? (

          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">

            Loading academic catalog...

          </div>

        ) : catalogError ? (

          <div
            role="alert"
            className="rounded-xl bg-red-50 p-5 text-red-700"
          >

            {catalogError}

          </div>

        ) : (

          <div className="grid items-start gap-6 lg:grid-cols-[340px_1fr]">

            <aside className="space-y-5">

              <DegreeProgramSelector
                programs={programs}
                selectedProgram={programId}
                onChange={setProgramId}
                disabled={busy}
              />

              <PlanningModeSelector
                mode={mode}
                onChange={setMode}
                disabled={busy}
              />

              <PlannerForm
                courses={courses}
                settings={settings}
                onChange={setSettings}
                onGenerate={handleGenerate}
                loading={busy}
                generateLabel={
                  mode === 'degree'
                    ? 'Generate intelligent degree plan'
                    : 'Generate academic plan'
                }
              />

              <SavedPlans
                plans={savedPlans}
                onLoad={handleLoad}
                onRename={handleRename}
                onDelete={handleDelete}
                busy={busy}
              />

            </aside>


            <div className="min-w-0 space-y-5">

              {programsError && (

                <div
                  role="alert"
                  className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
                >

                  {programsError}

                  {' '}Catalog planning remains available.

                </div>

              )}


              <DegreeProgress
                programId={programId}
                completedCourses={
                  settings.completed_courses
                }
              />


              {error && (

                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >

                  {error}

                </div>

              )}


              {message && (

                <div
                  role="status"
                  className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
                >

                  {message}

                </div>

              )}


              {settingsChanged && (

                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">

                  Your planning preferences or degree
                  program have changed. Generate a new
                  plan to refresh the results.

                </div>

              )}


              {degreeResult && !settingsChanged && (

                <ProjectedProgress
                  result={degreeResult}
                />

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
                    maxUnits={
                      generatedSettings.max_units
                    }
                  />

                </>

              ) : (

                <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">

                  <GraduationCap
                    size={44}
                    className="mx-auto mb-4 text-slate-300"
                  />

                  <h2 className="font-semibold text-uci-blue">

                    Your academic plan starts here

                  </h2>

                  <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">

                    Select your degree program,
                    choose your completed courses,
                    configure your preferences,
                    and generate your academic roadmap.

                  </p>

                </div>

              )}

            </div>

          </div>

        )}


        <footer className="mt-12 border-t border-slate-200 pt-5 text-center text-xs text-slate-400">

          AnteaterPlan is an independent academic planning
          project using a partial demonstration catalog.
          Not an official UC Irvine advising service.

        </footer>

      </main>

    </div>

  )

}
