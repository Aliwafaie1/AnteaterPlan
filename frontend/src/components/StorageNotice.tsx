
import {
  useEffect,
  useState,
} from 'react'

import {
  Database,
  HardDrive,
  Info,
} from 'lucide-react'

import { api } from '../api/client'


type StorageMode =
  | 'loading'
  | 'browser'
  | 'database'
  | 'unknown'


export default function StorageNotice() {

  const [mode, setMode] =
    useState<StorageMode>('loading')


  useEffect(() => {

    let active = true

    api.getConfig()

      .then(config => {

        if (!active) return

        setMode(
          config.saved_plans_enabled
            ? 'database'
            : 'browser',
        )

      })

      .catch(() => {

        if (active) {

          setMode('unknown')

        }

      })

    return () => {

      active = false

    }

  }, [])


  if (mode === 'loading') {

    return (

      <div
        role="status"
        className="text-xs text-slate-500"
      >

        Checking storage configuration...

      </div>

    )

  }


  if (mode === 'unknown') {

    return (

      <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3">

        <Info
          size={18}
          className="mt-0.5 shrink-0 text-amber-600"
        />

        <div>

          <p className="text-sm font-semibold text-amber-900">

            Storage status unavailable

          </p>

          <p className="mt-1 text-xs leading-relaxed text-amber-800">

            Unable to confirm where saved plans
            will be stored.

          </p>

        </div>

      </div>

    )

  }


  const browserStorage = mode === 'browser'


  return (

    <aside
      aria-label="Plan storage information"
      className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3"
    >

      {

        browserStorage

          ? <HardDrive
              size={18}
              className="mt-0.5 shrink-0 text-uci-blue"
            />

          : <Database
              size={18}
              className="mt-0.5 shrink-0 text-uci-blue"
            />

      }

      <div>

        <p className="text-sm font-semibold text-slate-800">

          {

            browserStorage

              ? 'Saved on this browser'

              : 'Local development database'

          }

        </p>

        <p className="mt-1 text-xs leading-relaxed text-slate-600">

          {

            browserStorage

              ? 'Saved plans remain in this browser profile. Clearing site data may remove them. Plans are not synchronized across devices.'

              : 'Saved plans are stored in the development PostgreSQL database. This mode does not provide individual user accounts.'

          }

        </p>

        <p className="mt-2 text-xs leading-relaxed text-slate-500">

          Course selections are sent to the API
          when generating or auditing plans.
          Avoid entering sensitive personal information.

        </p>

      </div>

    </aside>

  )

}
