
import { useState } from 'react'
import { Search, CheckCircle2 } from 'lucide-react'
import type { Course } from '../types'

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

  const availableCourses = [
    ...new Set(
      courses.flatMap(course => [
        course.code,
        ...course.prerequisites,
        ...course.alternative_prerequisites.flat(),
      ])
    ),
  ].sort()

  const filteredCourses = availableCourses.filter(code => {
    const course = courses.find(c => c.code === code)

    return `${code} ${course?.title ?? ''}`
      .toLowerCase()
      .includes(query.toLowerCase())
  })

  function toggleCourse(code: string) {

    if (selected.includes(code)) {
      onChange(selected.filter(c => c !== code))
    } else {
      onChange([...selected, code])
    }

  }

  return (
    <div>

      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold">
          Completed courses
        </h3>

        <span className="text-xs text-slate-500">
          {selected.length} selected
        </span>
      </div>

      <div className="mb-3 flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">

        <Search size={16} className="text-slate-400" />

        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search courses..."
          aria-label="Search courses"
          className="w-full bg-transparent text-sm outline-none"
        />

      </div>

      <div className="max-h-64 space-y-2 overflow-y-auto">

        {filteredCourses.map(code => {

          const course = courses.find(c => c.code === code)
          const isSelected = selected.includes(code)

          return (
            <button
              key={code}
              type="button"
              aria-pressed={isSelected}
              onClick={() => toggleCourse(code)}
              className={`flex w-full items-center justify-between rounded-lg border p-3 text-left transition ${
                isSelected
                  ? 'border-uci-light-blue bg-blue-50'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >

              <div>
                <p className="text-sm font-semibold text-uci-blue">
                  {code}
                </p>

                <p className="text-xs text-slate-500">
                  {course?.title ?? 'External prerequisite'}
                </p>
              </div>

              {isSelected && (
                <CheckCircle2
                  size={18}
                  className="text-uci-light-blue"
                />
              )}

            </button>
          )

        })}

        {filteredCourses.length === 0 && (
          <p className="py-4 text-center text-sm text-slate-500">
            No matching courses.
          </p>
        )}

      </div>

    </div>
  )
}
