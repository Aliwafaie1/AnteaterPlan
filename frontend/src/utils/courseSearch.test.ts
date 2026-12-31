
import {
  describe,
  expect,
  it,
} from 'vitest'

import {
  compactSearch,
  getDepartment,
  buildSelectableCourses,
  matchesCourse,
  filterCourses,
} from './courseSearch'

import {
  mockCourses,
} from '../test/fixtures'


describe('compactSearch', () => {

  it('removes spaces and normalizes case', () => {

    expect(
      compactSearch('cs 178'),
    ).toBe('CS178')

  })

  it('removes punctuation', () => {

    expect(
      compactSearch('I&C SCI 31'),
    ).toBe('ICSCI31')

  })

  it('handles empty input', () => {

    expect(
      compactSearch(''),
    ).toBe('')

  })

})


describe('getDepartment', () => {

  it('extracts the CS department', () => {

    expect(
      getDepartment('CS 178'),
    ).toBe('CS')

  })

  it('extracts the mathematics department', () => {

    expect(
      getDepartment('MATH 2B'),
    ).toBe('MATH')

  })

  it('handles honors courses', () => {

    expect(
      getDepartment('ICS H32'),
    ).toBe('ICS')

  })

})


describe('buildSelectableCourses', () => {

  it('includes all catalog courses', () => {

    const courses = buildSelectableCourses(
      mockCourses,
    )

    expect(courses).toHaveLength(8)

  })

  it('includes external prerequisites', () => {

    const courses = buildSelectableCourses(
      mockCourses,
    )

    const external = courses.find(
      course => course.code === 'ICS H32',
    )

    expect(external).toEqual({
      code: 'ICS H32',
      title: 'External prerequisite',
      department: 'ICS',
      external: true,
    })

  })

  it('does not duplicate prerequisite courses', () => {

    const courses = buildSelectableCourses(
      mockCourses,
    )

    const codes = courses.map(
      course => course.code,
    )

    expect(
      new Set(codes).size,
    ).toBe(codes.length)

  })

  it('returns an empty array for an empty catalog', () => {

    expect(
      buildSelectableCourses([]),
    ).toEqual([])

  })

})


describe('matchesCourse', () => {

  const courses = buildSelectableCourses(
    mockCourses,
  )

  const cs178 = courses.find(
    course => course.code === 'CS 178',
  )!

  const ics31 = courses.find(
    course => course.code === 'ICS 31',
  )!

  const math2b = courses.find(
    course => course.code === 'MATH 2B',
  )!


  it('matches the canonical course code', () => {

    expect(
      matchesCourse(cs178, 'CS 178'),
    ).toBe(true)

  })

  it('matches compact course codes', () => {

    expect(
      matchesCourse(cs178, 'cs178'),
    ).toBe(true)

  })

  it('matches official CS department aliases', () => {

    expect(
      matchesCourse(cs178, 'COMPSCI178'),
    ).toBe(true)

  })

  it('matches official ICS department aliases', () => {

    expect(
      matchesCourse(ics31, 'I&C SCI 31'),
    ).toBe(true)

  })

  it('matches mathematics course codes', () => {

    expect(
      matchesCourse(math2b, 'math2b'),
    ).toBe(true)

  })

  it('matches course titles', () => {

    expect(
      matchesCourse(cs178, 'machine learning'),
    ).toBe(true)

  })

  it('matches department names', () => {

    expect(
      matchesCourse(cs178, 'COMPSCI'),
    ).toBe(true)

  })

  it('rejects unrelated search queries', () => {

    expect(
      matchesCourse(cs178, 'biology'),
    ).toBe(false)

  })

  it('matches empty queries', () => {

    expect(
      matchesCourse(cs178, ''),
    ).toBe(true)

  })

})


describe('filterCourses', () => {

  const courses = buildSelectableCourses(
    mockCourses,
  )


  it('returns all courses without filters', () => {

    const results = filterCourses(
      courses,
      '',
      'ALL',
      [],
      false,
    )

    expect(results).toHaveLength(8)

  })

  it('filters by department', () => {

    const results = filterCourses(
      courses,
      '',
      'MATH',
      [],
      false,
    )

    expect(
      results.map(course => course.code),
    ).toEqual([
      'MATH 2A',
      'MATH 2B',
    ])

  })

  it('filters selected courses', () => {

    const results = filterCourses(
      courses,
      '',
      'ALL',
      ['ICS 31', 'CS 178'],
      true,
    )

    expect(
      results.map(course => course.code),
    ).toEqual([
      'CS 178',
      'ICS 31',
    ])

  })

  it('combines search and department filters', () => {

    const results = filterCourses(
      courses,
      'calculus',
      'MATH',
      [],
      false,
    )

    expect(results).toHaveLength(2)

  })

  it('combines selected and department filters', () => {

    const results = filterCourses(
      courses,
      '',
      'MATH',
      ['ICS 31', 'MATH 2A'],
      true,
    )

    expect(
      results.map(course => course.code),
    ).toEqual([
      'MATH 2A',
    ])

  })

  it('returns no results for unknown courses', () => {

    const results = filterCourses(
      courses,
      'unknown course',
      'ALL',
      [],
      false,
    )

    expect(results).toEqual([])

  })

})
