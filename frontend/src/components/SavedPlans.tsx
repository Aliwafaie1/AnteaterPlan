
import { FolderOpen, Trash2, Pencil } from 'lucide-react'
import type { SavedPlan } from '../types'

interface SavedPlansProps {
  plans: SavedPlan[]
  onLoad: (plan: SavedPlan) => void
  onDelete: (id: string) => void
  onRename: (id: string, name: string) => void
  busy: boolean
}

export default function SavedPlans({
  plans,
  onLoad,
  onDelete,
  onRename,
  busy,
}: SavedPlansProps) {

  function handleRename(plan: SavedPlan) {

    const name = window.prompt(
      'Enter a new plan name:',
      plan.name
    )

    if (name?.trim() && name.trim() !== plan.name) {
      onRename(plan.id, name.trim())
    }

  }

  function handleDelete(plan: SavedPlan) {

    const confirmed = window.confirm(
      `Delete "${plan.name}"?`
    )

    if (confirmed) {
      onDelete(plan.id)
    }

  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">

      <div className="mb-4 flex items-center gap-2">

        <FolderOpen
          size={20}
          className="text-uci-light-blue"
        />

        <h2 className="font-bold text-uci-blue">
          Saved plans
        </h2>

        <span className="ml-auto text-xs text-slate-500">
          {plans.length} saved
        </span>

      </div>

      {plans.length === 0 && (
        <p className="rounded-lg bg-slate-50 p-4 text-center text-sm text-slate-500">
          No saved plans yet.
        </p>
      )}

      <div className="space-y-3">

        {plans.map(plan => (

          <div
            key={plan.id}
            className="rounded-lg border border-slate-200 p-3"
          >

            <button
              type="button"
              disabled={busy}
              onClick={() => onLoad(plan)}
              className="w-full text-left disabled:opacity-50"
            >

              <p className="font-semibold text-uci-blue hover:underline">
                {plan.name}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {plan.plan_data.total_units} units
                {' · '}
                {plan.plan_data.quarters.length} quarters
              </p>

              <p className="mt-1 text-xs text-slate-400">
                {new Date(plan.created_at).toLocaleDateString()}
              </p>

            </button>

            <div className="mt-3 flex gap-2">

              <button
                type="button"
                disabled={busy}
                onClick={() => handleRename(plan)}
                className="flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs hover:bg-slate-50 disabled:opacity-50"
              >
                <Pencil size={12} />
                Rename
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => handleDelete(plan)}
                className="flex items-center gap-1 rounded-md border border-red-100 px-2 py-1 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 size={12} />
                Delete
              </button>

            </div>

          </div>

        ))}

      </div>

    </section>
  )
}
