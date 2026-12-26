
import { useEffect, useState } from 'react'
import { BookOpen, CalendarDays, Network } from 'lucide-react'

import Header from './components/Header'
import { api } from './api/client'
import type { Course } from './types'

export default function App() {

  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {

    api.getCourses()
      .then(setCourses)
      .catch((err: Error) => {
        setError(err.message)
      })
      .finally(() => {
        setLoading(false)
      })

  }, [])

  const totalUnits = courses.reduce(
    (total, course) => total + course.units,
    0
  )

  return (
    <div className="min-h-screen">

      <Header />

      <main className="mx-auto max-w-7xl px-6 py-10">

        <div className="mb-8">

          <p className="mb-2 text-sm font-semibold text-uci-light-blue">
            YOUR ACADEMIC WORKSPACE
          </p>

          <h2 className="text-3xl font-bold text-uci-blue">
            Plan your path to graduation.
          </h2>

          <p className="mt-2 text-slate-500">
            Build intelligent, prerequisite-aware
            academic schedules at UC Irvine.
          </p>

        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <BookOpen className="mb-3 text-uci-light-blue" />
            <p className="text-3xl font-bold">
              {courses.length}
            </p>
            <p className="text-sm text-slate-500">
              Catalog courses
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <CalendarDays className="mb-3 text-uci-light-blue" />
            <p className="text-3xl font-bold">
              {totalUnits}
            </p>
            <p className="text-sm text-slate-500">
              Catalog units
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <Network className="mb-3 text-uci-light-blue" />
            <p className="text-xl font-bold">
              Graph-based
            </p>
            <p className="text-sm text-slate-500">
              Scheduling engine
            </p>
          </div>

        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-6">

          <h3 className="mb-5 text-xl font-bold">
            Course Catalog
          </h3>

          {loading && (
            <p className="text-slate-500">
              Loading courses...
            </p>
          )}

          {error && (
            <p className="rounded-lg bg-red-50 p-4 text-red-700">
              Unable to connect to backend: {error}
            </p>
          )}

          <div className="grid gap-3">

            {courses.map(course => (

              <div
                key={course.code}
                className="flex items-center justify-between rounded-lg border border-slate-200 p-4"
              >

                <div>
                  <p className="font-semibold text-uci-blue">
                    {course.code}
                  </p>

                  <p className="text-sm text-slate-500">
                    {course.title}
                  </p>
                </div>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm text-uci-blue">
                  {course.units} units
                </span>

              </div>

            ))}

          </div>

        </section>

      </main>

    </div>
  )
}
