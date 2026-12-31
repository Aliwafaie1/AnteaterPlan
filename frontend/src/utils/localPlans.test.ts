
import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest'

import type {
  AcademicPlan,
  PlanRequest,
} from '../types'

import {
  getLocalPlans,
  saveLocalPlan,
  updateLocalPlan,
  deleteLocalPlan,
} from './localPlans'


const request: PlanRequest = {
  completed_courses: ['ICS 31'],
  start_quarter: 'Fall',
  start_year: 2027,
  max_units: 16,
  max_quarters: 12,
}


const plan: AcademicPlan = {
  quarters: [],
  unscheduled_courses: [],
  total_units: 0,
  is_complete: true,
}


beforeEach(() => {

  localStorage.clear()

})


describe('localPlans', () => {

  it('returns an empty initial list', () => {

    expect(
      getLocalPlans(),
    ).toEqual([])

  })


  it('saves an academic plan', () => {

    const saved = saveLocalPlan(
      'My Plan',
      request,
      plan,
    )

    expect(saved.name).toBe('My Plan')

    expect(saved.id).toBeTruthy()

    expect(
      getLocalPlans(),
    ).toEqual([saved])

  })


  it('generates unique identifiers', () => {

    const first = saveLocalPlan(
      'First',
      request,
      plan,
    )

    const second = saveLocalPlan(
      'Second',
      request,
      plan,
    )

    expect(first.id).not.toBe(second.id)

  })


  it('lists newest plans first', () => {

    saveLocalPlan(
      'First',
      request,
      plan,
    )

    saveLocalPlan(
      'Second',
      request,
      plan,
    )

    expect(
      getLocalPlans().map(item => item.name),
    ).toEqual([
      'Second',
      'First',
    ])

  })


  it('trims plan names', () => {

    const saved = saveLocalPlan(
      '  My Plan  ',
      request,
      plan,
    )

    expect(saved.name).toBe('My Plan')

  })


  it('renames a saved plan', () => {

    const saved = saveLocalPlan(
      'Original',
      request,
      plan,
    )

    const updated = updateLocalPlan(
      saved.id,
      'Updated',
    )

    expect(updated.name).toBe('Updated')

    expect(updated.id).toBe(saved.id)

    expect(
      getLocalPlans()[0].name,
    ).toBe('Updated')

  })


  it('preserves plan data during rename', () => {

    const saved = saveLocalPlan(
      'Original',
      request,
      plan,
    )

    const updated = updateLocalPlan(
      saved.id,
      'Updated',
    )

    expect(updated.request_data).toEqual(
      request,
    )

    expect(updated.plan_data).toEqual(
      plan,
    )

  })


  it('deletes a saved plan', () => {

    const saved = saveLocalPlan(
      'My Plan',
      request,
      plan,
    )

    deleteLocalPlan(saved.id)

    expect(
      getLocalPlans(),
    ).toEqual([])

  })


  it('rejects empty plan names', () => {

    expect(() =>
      saveLocalPlan(
        '   ',
        request,
        plan,
      ),
    ).toThrow('Plan names cannot be empty.')

  })


  it('rejects excessively long names', () => {

    expect(() =>
      saveLocalPlan(
        'A'.repeat(121),
        request,
        plan,
      ),
    ).toThrow(
      'Plan names cannot exceed 120 characters.',
    )

  })


  it('rejects updates to missing plans', () => {

    expect(() =>
      updateLocalPlan(
        'missing-id',
        'Updated',
      ),
    ).toThrow('Academic plan not found.')

  })


  it('rejects deletion of missing plans', () => {

    expect(() =>
      deleteLocalPlan('missing-id'),
    ).toThrow('Academic plan not found.')

  })


  it('rejects corrupted storage', () => {

    localStorage.setItem(
      'anteaterplan.saved-plans.v1',
      '{invalid-json',
    )

    expect(() =>
      getLocalPlans(),
    ).toThrow(
      'Saved plan storage is corrupted.',
    )

  })


  it('rejects invalid storage structures', () => {

    localStorage.setItem(
      'anteaterplan.saved-plans.v1',
      '{}',
    )

    expect(() =>
      getLocalPlans(),
    ).toThrow(
      'Saved plan storage is invalid.',
    )

  })

})
