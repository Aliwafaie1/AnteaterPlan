
import type { Course } from '../types'

export const DEPARTMENT_ALIASES: Record<string, string[]> = {
  CS: ['COMPSCI', 'COMPUTER SCIENCE'],
  ICS: ['I&C SCI', 'ICSCI', 'INFORMATION AND COMPUTER SCIENCE'],
  MATH: ['MATHEMATICS'],
  STATS: ['STATISTICS'],
  IN4MATX: ['INFORMATICS'],
  SWE: ['SOFTWARE ENGINEERING'],
  EECS: ['ELECTRICAL ENGINEERING AND COMPUTER SCIENCE'],
}

export interface SelectableCourse {
  code: string
  title: string
  department: string
  external: boolean
}

export function compactSearch(value: string): string {
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
}

export function getDepartment(code: string): string {
  return code.trim().split(/\s+/)[0]
}

export function buildSelectableCourses(
  courses: Course[],
): SelectableCourse[] {

  const catalog = new Map(
    courses.map(course => [course.code, course]),
  )

  const codes = new Set<string>()

  for (const course of courses) {

    codes.add(course.code)

    for (const prerequisite of course.prerequisites) {
      codes.add(prerequisite)
    }

    for (const group of course.alternative_prerequisites) {

      for (const prerequisite of group) {
        codes.add(prerequisite)
      }

    }
  }

  return [...codes]
    .sort((a, b) =>
      a.localeCompare(b, undefined, {
        numeric: true,
      }),
    )
    .map(code => {

      const course = catalog.get(code)

      return {
        code,
        title: course?.title ?? 'External prerequisite',
        department: getDepartment(code),
        external: !course,
      }

    })
}

export function matchesCourse(
  course: SelectableCourse,
  query: string,
): boolean {

  const trimmed = query.trim()

  if (!trimmed) {
    return true
  }

  const normalizedQuery = trimmed.toLowerCase()

  const compactQuery = compactSearch(trimmed)

  const courseNumber = course.code
    .slice(course.department.length)
    .trim()

  const aliases =
    DEPARTMENT_ALIASES[course.department] ?? []

  const searchableCodes = [
    course.code,
    ...aliases.map(
      alias => `${alias} ${courseNumber}`,
    ),
  ]

  const searchableText = [
    course.code,
    course.title,
    course.department,
    ...aliases,
    ...searchableCodes,
  ].join(' ').toLowerCase()

  return (
    searchableText.includes(normalizedQuery)
    ||
    (
      compactQuery.length > 0
      &&
      searchableCodes.some(code =>
        compactSearch(code).includes(compactQuery),
      )
    )
  )
}

export function filterCourses(
  courses: SelectableCourse[],
  query: string,
  department: string,
  selected: string[],
  selectedOnly: boolean,
): SelectableCourse[] {

  const selectedSet = new Set(selected)

  return courses.filter(course => {

    if (
      department !== 'ALL'
      && course.department !== department
    ) {
      return false
    }

    if (
      selectedOnly
      && !selectedSet.has(course.code)
    ) {
      return false
    }

    return matchesCourse(course, query)

  })
}
