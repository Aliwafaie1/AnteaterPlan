
import {
  describe,
  expect,
  it,
} from 'vitest'

import {
  resolveApiUrl,
} from './environment'


describe('resolveApiUrl', () => {

  it('defaults to the local development API', () => {

    expect(
      resolveApiUrl(undefined, false),
    ).toBe(
      'http://127.0.0.1:8000/api/v1',
    )

  })


  it('defaults to a relative production API', () => {

    expect(
      resolveApiUrl(undefined, true),
    ).toBe('/api/v1')

  })


  it('supports Docker reverse proxy routing', () => {

    expect(
      resolveApiUrl('/api/v1', true),
    ).toBe('/api/v1')

  })


  it('supports hosted HTTPS backends', () => {

    expect(
      resolveApiUrl(
        'https://api.example.com/api/v1',
        true,
      ),
    ).toBe(
      'https://api.example.com/api/v1',
    )

  })


  it('removes trailing slashes', () => {

    expect(
      resolveApiUrl(
        'https://api.example.com/api/v1/',
        true,
      ),
    ).toBe(
      'https://api.example.com/api/v1',
    )

  })


  it('trims surrounding whitespace', () => {

    expect(
      resolveApiUrl(
        '  /api/v1  ',
        true,
      ),
    ).toBe('/api/v1')

  })


  it('rejects insecure production URLs', () => {

    expect(() =>
      resolveApiUrl(
        'http://api.example.com/api/v1',
        true,
      ),
    ).toThrow(
      'Production API URLs must use HTTPS.',
    )

  })


  it('rejects malformed URLs', () => {

    expect(() =>
      resolveApiUrl(
        'invalid-url',
        true,
      ),
    ).toThrow()

  })


  it('rejects unsupported protocols', () => {

    expect(() =>
      resolveApiUrl(
        'ftp://example.com/api/v1',
        false,
      ),
    ).toThrow()

  })


  it('rejects embedded credentials', () => {

    expect(() =>
      resolveApiUrl(
        'https://user:password@example.com/api/v1',
        true,
      ),
    ).toThrow()

  })


  it('rejects query parameters', () => {

    expect(() =>
      resolveApiUrl(
        'https://example.com/api/v1?debug=true',
        true,
      ),
    ).toThrow()

  })


  it('rejects URL fragments', () => {

    expect(() =>
      resolveApiUrl(
        'https://example.com/api/v1#test',
        true,
      ),
    ).toThrow()

  })


  it('rejects incorrect API paths', () => {

    expect(() =>
      resolveApiUrl(
        'https://example.com/api/v2',
        true,
      ),
    ).toThrow()

  })


  it('supports local HTTP development', () => {

    expect(
      resolveApiUrl(
        'http://localhost:8000/api/v1',
        false,
      ),
    ).toBe(
      'http://localhost:8000/api/v1',
    )

  })

})
