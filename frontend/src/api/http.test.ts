
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {
  ApiError,
  RequestTimeoutError,
  requestJson,
} from './http'


const URL = 'https://example.com/api/v1/courses'

const fetchMock = vi.fn()


function jsonResponse(
  body: unknown,
  status = 200,
): Response {

  return new Response(
    JSON.stringify(body),
    {
      status,
      headers: {
        'Content-Type': 'application/json',
      },
    },
  )

}


function mockPendingRequest() {

  fetchMock.mockImplementation(
    (_url: string, options: RequestInit) => {

      return new Promise<Response>(
        (_resolve, reject) => {

          const signal = options.signal

          const abort = () => {

            reject(
              signal?.reason ??
              new DOMException(
                'Request aborted',
                'AbortError',
              ),
            )

          }

          if (signal?.aborted) {

            abort()

          } else {

            signal?.addEventListener(
              'abort',
              abort,
              { once: true },
            )

          }

        },
      )

    },
  )

}


beforeEach(() => {

  fetchMock.mockReset()

  vi.stubGlobal('fetch', fetchMock)

})


afterEach(() => {

  vi.unstubAllGlobals()

  vi.useRealTimers()

})


describe('requestJson', () => {

  it('returns parsed JSON responses', async () => {

    const courses = [
      {
        code: 'ICS 31',
        title: 'Introduction to Programming',
      },
    ]

    fetchMock.mockResolvedValue(
      jsonResponse(courses),
    )

    await expect(
      requestJson(URL),
    ).resolves.toEqual(courses)

  })


  it('handles empty 204 responses', async () => {

    fetchMock.mockResolvedValue(
      new Response(null, { status: 204 }),
    )

    await expect(
      requestJson(URL),
    ).resolves.toBeUndefined()

  })


  it('preserves API error messages', async () => {

    fetchMock.mockResolvedValue(
      jsonResponse(
        { detail: 'Course not found' },
        404,
      ),
    )

    await expect(
      requestJson(URL),
    ).rejects.toMatchObject({
      name: 'ApiError',
      message: 'Course not found',
      status: 404,
    })

  })


  it('handles server errors without JSON', async () => {

    fetchMock.mockResolvedValue(
      new Response(
        'Internal Server Error',
        { status: 500 },
      ),
    )

    await expect(
      requestJson(URL),
    ).rejects.toMatchObject({
      message: 'API request failed: 500',
      status: 500,
    })

  })


  it('handles structured validation errors', async () => {

    fetchMock.mockResolvedValue(
      jsonResponse(
        {
          detail: [
            { msg: 'Invalid input' },
          ],
        },
        422,
      ),
    )

    await expect(
      requestJson(URL),
    ).rejects.toBeInstanceOf(ApiError)

  })


  it('provides helpful network failure messages', async () => {

    fetchMock.mockRejectedValue(
      new TypeError('Failed to fetch'),
    )

    await expect(
      requestJson(URL),
    ).rejects.toThrow(
      'Unable to connect to the server.',
    )

  })


  it('sets the JSON accept header', async () => {

    fetchMock.mockResolvedValue(
      jsonResponse([]),
    )

    await requestJson(URL)

    const options =
      fetchMock.mock.calls[0][1] as RequestInit

    const headers = new Headers(options.headers)

    expect(
      headers.get('Accept'),
    ).toBe('application/json')

  })


  it('sets JSON content type for request bodies', async () => {

    fetchMock.mockResolvedValue(
      jsonResponse({ success: true }),
    )

    await requestJson(URL, {
      method: 'POST',
      body: JSON.stringify({
        completed_courses: ['ICS 31'],
      }),
    })

    const options =
      fetchMock.mock.calls[0][1] as RequestInit

    const headers = new Headers(options.headers)

    expect(
      headers.get('Content-Type'),
    ).toBe('application/json')

  })


  it('avoids unnecessary content type on GET', async () => {

    fetchMock.mockResolvedValue(
      jsonResponse([]),
    )

    await requestJson(URL)

    const options =
      fetchMock.mock.calls[0][1] as RequestInit

    const headers = new Headers(options.headers)

    expect(
      headers.has('Content-Type'),
    ).toBe(false)

  })


  it('preserves caller-provided headers', async () => {

    fetchMock.mockResolvedValue(
      jsonResponse([]),
    )

    await requestJson(URL, {
      headers: {
        'X-Request-ID': 'test-request',
      },
    })

    const options =
      fetchMock.mock.calls[0][1] as RequestInit

    const headers = new Headers(options.headers)

    expect(
      headers.get('X-Request-ID'),
    ).toBe('test-request')

  })


  it('preserves HTTP methods', async () => {

    fetchMock.mockResolvedValue(
      new Response(null, { status: 204 }),
    )

    await requestJson(URL, {
      method: 'DELETE',
    })

    expect(
      fetchMock.mock.calls[0][1].method,
    ).toBe('DELETE')

  })


  it('times out slow requests', async () => {

    vi.useFakeTimers()

    mockPendingRequest()

    const pending = requestJson(
      URL,
      {},
      1000,
    )

    const assertion = expect(
      pending,
    ).rejects.toBeInstanceOf(
      RequestTimeoutError,
    )

    await vi.advanceTimersByTimeAsync(1000)

    await assertion

  })


  it('supports external request cancellation', async () => {

    mockPendingRequest()

    const controller = new AbortController()

    const pending = requestJson(
      URL,
      {
        signal: controller.signal,
      },
    )

    const assertion = expect(
      pending,
    ).rejects.toMatchObject({
      name: 'AbortError',
    })

    controller.abort()

    await assertion

  })


  it('handles already cancelled requests', async () => {

    mockPendingRequest()

    const controller = new AbortController()

    controller.abort()

    await expect(
      requestJson(URL, {
        signal: controller.signal,
      }),
    ).rejects.toMatchObject({
      name: 'AbortError',
    })

  })


  it('clears timeout timers after success', async () => {

    vi.useFakeTimers()

    fetchMock.mockResolvedValue(
      jsonResponse([]),
    )

    await requestJson(URL)

    expect(
      vi.getTimerCount(),
    ).toBe(0)

  })


  it('clears timeout timers after failure', async () => {

    vi.useFakeTimers()

    fetchMock.mockRejectedValue(
      new TypeError('Network failure'),
    )

    await expect(
      requestJson(URL),
    ).rejects.toThrow()

    expect(
      vi.getTimerCount(),
    ).toBe(0)

  })

})
