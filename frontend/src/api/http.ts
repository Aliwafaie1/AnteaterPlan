
export const DEFAULT_TIMEOUT_MS = 60_000


export class ApiError extends Error {

  readonly status: number

  constructor(message: string, status: number) {

    super(message)

    this.name = 'ApiError'

    this.status = status

  }

}


export class RequestTimeoutError extends Error {

  constructor() {

    super(
      'The server is taking too long to respond. ' +
      'Please try again.',
    )

    this.name = 'RequestTimeoutError'

  }

}


export async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<T> {

  const controller = new AbortController()

  const externalSignal = options.signal

  let timedOut = false

  const cancelRequest = () => {

    controller.abort(externalSignal?.reason)

  }

  if (externalSignal?.aborted) {

    cancelRequest()

  } else {

    externalSignal?.addEventListener(
      'abort',
      cancelRequest,
      { once: true },
    )

  }

  const timer = setTimeout(() => {

    timedOut = true

    controller.abort()

  }, timeoutMs)

  try {

    const headers = new Headers(options.headers)

    if (
      options.body &&
      !headers.has('Content-Type')
    ) {

      headers.set(
        'Content-Type',
        'application/json',
      )

    }

    if (!headers.has('Accept')) {

      headers.set(
        'Accept',
        'application/json',
      )

    }

    const response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    })

    if (!response.ok) {

      const body = await response
        .json()
        .catch(() => null)

      const detail = body?.detail

      const message =
        typeof detail === 'string'
          ? detail
          : `API request failed: ${response.status}`

      throw new ApiError(
        message,
        response.status,
      )

    }

    if (response.status === 204) {

      return undefined as T

    }

    return await response.json() as T

  } catch (error) {

    if (timedOut) {

      throw new RequestTimeoutError()

    }

    if (externalSignal?.aborted) {

      throw error

    }

    if (error instanceof TypeError) {

      throw new Error(
        'Unable to connect to the server. ' +
        'Check your connection and try again.',
      )

    }

    throw error

  } finally {

    clearTimeout(timer)

    externalSignal?.removeEventListener(
      'abort',
      cancelRequest,
    )

  }

}
