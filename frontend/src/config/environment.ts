
const DEFAULT_DEVELOPMENT_API =
  'http://127.0.0.1:8000/api/v1'


export function resolveApiUrl(
  value: string | undefined,
  production: boolean,
): string {

  const configured = value?.trim()

  if (!configured) {

    return production
      ? '/api/v1'
      : DEFAULT_DEVELOPMENT_API

  }

  const normalized = configured.replace(
    /\/+$/,
    '',
  )

  if (normalized === '/api/v1') {

    return normalized

  }

  let parsed: URL

  try {

    parsed = new URL(normalized)

  } catch {

    throw new Error(
      'VITE_API_URL must be a valid API URL.',
    )

  }

  if (
    parsed.protocol !== 'http:' &&
    parsed.protocol !== 'https:'
  ) {

    throw new Error(
      'API URLs must use HTTP or HTTPS.',
    )

  }

  if (
    production &&
    parsed.protocol !== 'https:'
  ) {

    throw new Error(
      'Production API URLs must use HTTPS.',
    )

  }

  if (
    parsed.username ||
    parsed.password ||
    parsed.search ||
    parsed.hash
  ) {

    throw new Error(
      'API URLs cannot contain credentials, queries, or fragments.',
    )

  }

  if (parsed.pathname !== '/api/v1') {

    throw new Error(
      'API URLs must end with /api/v1.',
    )

  }

  return normalized

}


export const environment = Object.freeze({

  apiUrl: resolveApiUrl(
    import.meta.env.VITE_API_URL,
    import.meta.env.PROD,
  ),

  production: import.meta.env.PROD,

})
