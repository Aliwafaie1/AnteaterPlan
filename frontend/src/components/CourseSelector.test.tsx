
import { useState } from 'react'

import {
  describe,
  expect,
  it,
} from 'vitest'

import {
  render,
  screen,
} from '@testing-library/react'

import userEvent from '@testing-library/user-event'

import CourseSelector from './CourseSelector'

import {
  mockCourses,
} from '../test/fixtures'


interface TestSelectorProps {
  initialSelected?: string[]
}


function TestSelector({
  initialSelected = [],
}: TestSelectorProps) {

  const [selected, setSelected] =
    useState(initialSelected)

  return (

    <CourseSelector
      courses={mockCourses}
      selected={selected}
      onChange={setSelected}
    />

  )

}


describe('CourseSelector', () => {

  it('renders the course selector', () => {

    render(<TestSelector />)

    expect(
      screen.getByRole('heading', {
        name: 'Completed courses',
      }),
    ).toBeInTheDocument()

  })


  it('displays the initial selection count', () => {

    render(
      <TestSelector
        initialSelected={['ICS 31']}
      />,
    )

    expect(
      screen.getByText('1 selected'),
    ).toBeInTheDocument()

  })


  it('selects an individual course', async () => {

    const user = userEvent.setup()

    render(<TestSelector />)

    const course = screen.getByRole(
      'button',
      { name: /ICS 31/ },
    )

    await user.click(course)

    expect(course).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    expect(
      screen.getByText('1 selected'),
    ).toBeInTheDocument()

  })


  it('deselects an individual course', async () => {

    const user = userEvent.setup()

    render(
      <TestSelector
        initialSelected={['ICS 31']}
      />,
    )

    const course = screen.getByRole(
      'button',
      { name: /ICS 31/ },
    )

    await user.click(course)

    expect(course).toHaveAttribute(
      'aria-pressed',
      'false',
    )

    expect(
      screen.getByText('0 selected'),
    ).toBeInTheDocument()

  })


  it('searches using official course aliases', async () => {

    const user = userEvent.setup()

    render(<TestSelector />)

    await user.type(
      screen.getByRole('textbox', {
        name: 'Search courses',
      }),
      'COMPSCI178',
    )

    expect(
      screen.getByRole('button', {
        name: /CS 178/,
      }),
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('button', {
        name: /ICS 31/,
      }),
    ).not.toBeInTheDocument()

  })


  it('filters courses by department', async () => {

    const user = userEvent.setup()

    render(<TestSelector />)

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Filter courses by department',
      }),
      'MATH',
    )

    expect(
      screen.getByRole('button', {
        name: /MATH 2A/,
      }),
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('button', {
        name: /ICS 31/,
      }),
    ).not.toBeInTheDocument()

  })


  it('shows only selected courses', async () => {

    const user = userEvent.setup()

    render(
      <TestSelector
        initialSelected={['ICS 31']}
      />,
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Selected (1)',
      }),
    )

    expect(
      screen.getByRole('button', {
        name: /ICS 31/,
      }),
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('button', {
        name: /ICS 32/,
      }),
    ).not.toBeInTheDocument()

  })


  it('selects visible courses without losing hidden selections', async () => {

    const user = userEvent.setup()

    render(
      <TestSelector
        initialSelected={['ICS 31']}
      />,
    )

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Filter courses by department',
      }),
      'MATH',
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Select visible',
      }),
    )

    expect(
      screen.getByText('3 selected'),
    ).toBeInTheDocument()

  })


  it('deselects visible courses while preserving hidden selections', async () => {

    const user = userEvent.setup()

    render(
      <TestSelector
        initialSelected={[
          'ICS 31',
          'MATH 2A',
          'MATH 2B',
        ]}
      />,
    )

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Filter courses by department',
      }),
      'MATH',
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Deselect visible',
      }),
    )

    expect(
      screen.getByText('1 selected'),
    ).toBeInTheDocument()

  })


  it('clears all selected courses', async () => {

    const user = userEvent.setup()

    render(
      <TestSelector
        initialSelected={[
          'ICS 31',
          'ICS 32',
        ]}
      />,
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Clear all selections',
      }),
    )

    expect(
      screen.getByText('0 selected'),
    ).toBeInTheDocument()

  })


  it('displays an empty search result', async () => {

    const user = userEvent.setup()

    render(<TestSelector />)

    await user.type(
      screen.getByRole('textbox', {
        name: 'Search courses',
      }),
      'unknown course',
    )

    expect(
      screen.getByText('No matching courses'),
    ).toBeInTheDocument()

  })


  it('resets filters without losing selections', async () => {

    const user = userEvent.setup()

    render(
      <TestSelector
        initialSelected={['ICS 31']}
      />,
    )

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Filter courses by department',
      }),
      'MATH',
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Reset filters',
      }),
    )

    expect(
      screen.getByRole('button', {
        name: /ICS 31/,
      }),
    ).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    expect(
      screen.getByText('1 selected'),
    ).toBeInTheDocument()

  })


  it('clears the search query', async () => {

    const user = userEvent.setup()

    render(<TestSelector />)

    const input = screen.getByRole(
      'textbox',
      { name: 'Search courses' },
    )

    await user.type(input, 'math')

    await user.click(
      screen.getByRole('button', {
        name: 'Clear course search',
      }),
    )

    expect(input).toHaveValue('')

  })


  it('labels external prerequisite courses', () => {

    render(<TestSelector />)

    expect(
      screen.getByRole('button', {
        name: /ICS H32/,
      }),
    ).toBeInTheDocument()

    expect(
      screen.getByText('External prerequisite'),
    ).toBeInTheDocument()

  })

})
