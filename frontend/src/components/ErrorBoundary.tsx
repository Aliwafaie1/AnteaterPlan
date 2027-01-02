
import { Component } from 'react'

import type {
  ErrorInfo,
  ReactNode,
} from 'react'

import {
  AlertTriangle,
  RefreshCw,
} from 'lucide-react'


interface Props {
  children: ReactNode
}


interface State {
  hasError: boolean
}


export default class ErrorBoundary extends Component<
  Props,
  State
> {

  state: State = {
    hasError: false,
  }


  static getDerivedStateFromError(): State {

    return {
      hasError: true,
    }

  }


  componentDidCatch(
    error: Error,
    info: ErrorInfo,
  ): void {

    if (import.meta.env.DEV) {

      console.error(
        'AnteaterPlan rendering error:',
        error,
        info.componentStack,
      )

    }

  }


  handleRetry = (): void => {

    this.setState({
      hasError: false,
    })

  }


  handleReload = (): void => {

    window.location.reload()

  }


  render() {

    if (!this.state.hasError) {

      return this.props.children

    }

    return (

      <main
        className="flex min-h-screen items-center justify-center bg-slate-50 px-6"
      >

        <section
          role="alert"
          className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"
        >

          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">

            <AlertTriangle
              size={30}
              className="text-amber-600"
              aria-hidden="true"
            />

          </div>

          <h1 className="text-2xl font-bold text-slate-900">

            Something went wrong

          </h1>

          <p className="mt-3 text-sm leading-relaxed text-slate-600">

            AnteaterPlan encountered an unexpected error.
            Try reopening the planner or refreshing the page.

          </p>

          <p className="mt-2 text-sm text-slate-500">

            Unsaved changes may be lost during recovery.

          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">

            <button
              type="button"
              onClick={this.handleRetry}
              className="rounded-lg bg-uci-blue px-5 py-3 text-sm font-semibold text-white hover:opacity-90"
            >

              Try again

            </button>

            <button
              type="button"
              onClick={this.handleReload}
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >

              <RefreshCw size={16} />

              Refresh page

            </button>

          </div>

        </section>

      </main>

    )

  }

}
