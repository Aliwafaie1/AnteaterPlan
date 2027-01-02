
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {
  render,
  screen,
} from '@testing-library/react'

import userEvent from '@testing-library/user-event'

import ErrorBoundary from './ErrorBoundary'


function HealthyComponent() {

  return <div>Academic planner loaded</div>

}


function BrokenComponent(): never {

  throw new Error('Simulated rendering failure')

}


beforeEach(() => {

  vi.spyOn(
    console,
    'error',
  ).mockImplementation(() => {})

})


afterEach(() => {

  vi.restoreAllMocks()

})


describe('ErrorBoundary', () => {

  it('renders healthy child components', () => {

    render(

      <ErrorBoundary>

        <HealthyComponent />

      </ErrorBoundary>,

    )

    expect(
      screen.getByText('Academic planner loaded'),
    ).toBeInTheDocument()

  })


  it('does not show recovery UI during normal rendering', () => {

    render(

      <ErrorBoundary>

        <HealthyComponent />

      </ErrorBoundary>,

    )

    expect(
      screen.queryByRole('alert'),
    ).not.toBeInTheDocument()

  })


  it('displays a fallback when a child throws', () => {

    render(

      <ErrorBoundary>

        <BrokenComponent />

      </ErrorBoundary>,

    )

    expect(
      screen.getByRole('alert'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('Something went wrong'),
    ).toBeInTheDocument()

  })


  it('provides a retry action', () => {

    render(

      <ErrorBoundary>

        <BrokenComponent />

      </ErrorBoundary>,

    )

    expect(
      screen.getByRole('button', {
        name: 'Try again',
      }),
    ).toBeInTheDocument()

  })


  it('provides a page refresh action', () => {

    render(

      <ErrorBoundary>

        <BrokenComponent />

      </ErrorBoundary>,

    )

    expect(
      screen.getByRole('button', {
        name: 'Refresh page',
      }),
    ).toBeInTheDocument()

  })


  it('does not expose internal error messages', () => {

    render(

      <ErrorBoundary>

        <BrokenComponent />

      </ErrorBoundary>,

    )

    expect(
      screen.queryByText(
        'Simulated rendering failure',
      ),
    ).not.toBeInTheDocument()

  })


  it('recovers when the underlying error is resolved', async () => {

    const user = userEvent.setup()

    let shouldThrow = true

    function RecoverableComponent() {

      if (shouldThrow) {

        throw new Error('Temporary failure')

      }

      return <div>Planner recovered</div>

    }

    render(

      <ErrorBoundary>

        <RecoverableComponent />

      </ErrorBoundary>,

    )

    expect(
      screen.getByRole('alert'),
    ).toBeInTheDocument()

    shouldThrow = false

    await user.click(
      screen.getByRole('button', {
        name: 'Try again',
      }),
    )

    expect(
      screen.getByText('Planner recovered'),
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('alert'),
    ).not.toBeInTheDocument()

  })


  it('retains the fallback if the error persists', async () => {

    const user = userEvent.setup()

    render(

      <ErrorBoundary>

        <BrokenComponent />

      </ErrorBoundary>,

    )

    await user.click(
      screen.getByRole('button', {
        name: 'Try again',
      }),
    )

    expect(
      screen.getByRole('alert'),
    ).toBeInTheDocument()

  })

})
