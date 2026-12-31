
import { useMemo, useState } from 'react'

import {
  Search,
  CheckCircle2,
  X,
  Filter,
  CheckSquare,
  ListChecks,
} from 'lucide-react'

import type { Course } from '../types'

import {
  buildSelectableCourses,
  filterCourses,
} from '../utils/courseSearch'


interface CourseSelectorProps {
  courses: Course[]
  selected: string[]
  onChange: (courses: string[]) => void
}


export default function CourseSelector({
  courses,
  selected,
  onChange,
}: CourseSelectorProps) {

  const [query, setQuery] = useState('')

  const [department, setDepartment] =
    useState('ALL')

  const [selectedOnly, setSelectedOnly] =
    useState(false)


  const availableCourses = useMemo(
    () => buildSelectableCourses(courses),
    [courses],
  )


  const departments = useMemo(
    () => [
      ...new Set(
        availableCourses.map(
          course => course.department,
        ),
      ),
    ].sort(),
    [availableCourses],
  )


  const selectedSet = useMemo(
    () => new Set(selected),
    [selected],
  )


  const filteredCourses = useMemo(
    () => filterCourses(
      availableCourses,
      query,
      department,
      selected,
      selectedOnly,
    ),
    [
      availableCourses,
      query,
      department,
      selected,
      selectedOnly,
    ],
  )


  const visibleSelectedCount =
    filteredCourses.filter(
      course => selectedSet.has(course.code),
    ).length


  const allVisibleSelected =
    filteredCourses.length > 0
    &&
    visibleSelectedCount === filteredCourses.length


  function toggleCourse(code: string) {

    if (selectedSet.has(code)) {

      onChange(
        selected.filter(
          item => item !== code,
        ),
      )

    } else {

      onChange([
        ...selected,
        code,
      ])

    }
  }


  function selectVisibleCourses() {

    onChange([
      ...new Set([
        ...selected,
        ...filteredCourses.map(
          course => course.code,
        ),
      ]),
    ])

  }


  function deselectVisibleCourses() {

    const visibleCodes = new Set(
      filteredCourses.map(
        course => course.code,
      ),
    )

    onChange(
      selected.filter(
        code => !visibleCodes.has(code),
      ),
    )

  }


  function clearAllCourses() {

    onChange([])

    setSelectedOnly(false)

  }


  function resetFilters() {

    setQuery('')

    setDepartment('ALL')

    setSelectedOnly(false)

  }


  return (

    <section aria-label="Completed course selection">

      <div className="mb-3 flex items-center justify-between">

        <h3 className="font-semibold text-slate-800">
          Completed courses
        </h3>

        <span
          aria-live="polite"
          className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-uci-blue"
        >
          {selectedSet.size} selected
        </span>

      </div>


      <p className="mb-3 text-xs leading-relaxed text-slate-500">
        Select courses you have already completed.
        These will be excluded from your generated schedule.
      </p>


      <div className="mb-3 flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 focus-within:border-uci-light-blue focus-within:ring-2 focus-within:ring-blue-100">

        <Search
          size={16}
          className="shrink-0 text-slate-400"
          aria-hidden="true"
        />

        <input
          value={query}
          onChange={event =>
            setQuery(event.target.value)
          }
          placeholder="Search code or title..."
          aria-label="Search courses"
          className="min-w-0 w-full bg-transparent text-sm outline-none"
        />

        {query && (

          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear course search"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >

            <X size={14} />

          </button>

        )}

      </div>


      <div className="mb-3 flex items-center gap-2">

        <Filter
          size={15}
          className="shrink-0 text-slate-400"
          aria-hidden="true"
        />

        <select
          value={department}
          onChange={event =>
            setDepartment(event.target.value)
          }
          aria-label="Filter courses by department"
          className="min-w-0 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
        >

          <option value="ALL">
            All departments
          </option>

          {departments.map(item => (

            <option
              key={item}
              value={item}
            >
              {item}
            </option>

          ))}

        </select>

      </div>


      <div className="mb-3 flex items-center gap-1 rounded-lg bg-slate-100 p-1">

        <button
          type="button"
          aria-pressed={!selectedOnly}
          onClick={() => setSelectedOnly(false)}
          className={`flex-1 rounded-md px-2 py-2 text-xs font-medium transition ${
            !selectedOnly
              ? 'bg-white text-uci-blue shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          All courses
        </button>


        <button
          type="button"
          aria-pressed={selectedOnly}
          onClick={() => setSelectedOnly(true)}
          className={`flex flex-1 items-center justify-center gap-1 rounded-md px-2 py-2 text-xs font-medium transition ${
            selectedOnly
              ? 'bg-white text-uci-blue shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >

          <ListChecks size={14} />

          Selected ({selectedSet.size})

        </button>

      </div>


      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">

        <span
          aria-live="polite"
          className="text-xs text-slate-500"
        >
          {filteredCourses.length} of{' '}
          {availableCourses.length} courses
        </span>


        <button
          type="button"
          disabled={filteredCourses.length === 0}
          onClick={
            allVisibleSelected
              ? deselectVisibleCourses
              : selectVisibleCourses
          }
          className="flex items-center gap-1 text-xs font-medium text-uci-light-blue hover:underline disabled:cursor-not-allowed disabled:opacity-40"
        >

          <CheckSquare size={13} />

          {allVisibleSelected
            ? 'Deselect visible'
            : 'Select visible'}

        </button>

      </div>


      <div className="max-h-80 space-y-2 overflow-y-auto pr-1">

        {filteredCourses.map(course => {

          const isSelected = selectedSet.has(
            course.code,
          )

          return (

            <button
              key={course.code}
              type="button"
              aria-pressed={isSelected}
              onClick={() =>
                toggleCourse(course.code)
              }
              className={`flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-uci-light-blue ${
                isSelected
                  ? 'border-uci-light-blue bg-blue-50'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
            >

              <div className="min-w-0">

                <div className="flex flex-wrap items-center gap-2">

                  <p className="text-sm font-semibold text-uci-blue">
                    {course.code}
                  </p>

                  {course.external && (

                    <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                      External
                    </span>

                  )}

                </div>


                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                  {course.title}
                </p>

              </div>


              {isSelected ? (

                <CheckCircle2
                  size={18}
                  className="shrink-0 text-uci-light-blue"
                  aria-hidden="true"
                />

              ) : (

                <span
                  aria-hidden="true"
                  className="h-[18px] w-[18px] shrink-0 rounded-full border border-slate-300"
                />

              )}

            </button>

          )

        })}


        {filteredCourses.length === 0 && (

          <div className="rounded-lg border border-dashed border-slate-200 px-4 py-8 text-center">

            <Search
              size={24}
              className="mx-auto mb-2 text-slate-300"
              aria-hidden="true"
            />

            <p className="text-sm font-medium text-slate-600">
              No matching courses
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Try another search or change your filters.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-3 text-xs font-medium text-uci-light-blue hover:underline"
            >
              Reset filters
            </button>

          </div>

        )}

      </div>


      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">

        <button
          type="button"
          onClick={resetFilters}
          className="text-xs text-slate-500 hover:text-uci-blue"
        >
          Reset filters
        </button>

        <button
          type="button"
          disabled={selectedSet.size === 0}
          onClick={clearAllCourses}
          className="text-xs font-medium text-red-500 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Clear all selections
        </button>

      </div>

    </section>

  )

}
