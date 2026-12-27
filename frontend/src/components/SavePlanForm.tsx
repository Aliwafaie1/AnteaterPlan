
import { useState } from 'react'
import { Save } from 'lucide-react'

interface SavePlanFormProps {
  onSave: (name: string) => Promise<boolean>
  disabled: boolean
  saving: boolean
}

export default function SavePlanForm({
  onSave,
  disabled,
  saving,
}: SavePlanFormProps) {

  const [name, setName] = useState('')

  return (
    <form
      onSubmit={async e => {

        e.preventDefault()

        if (!name.trim() || disabled || saving) return

        const success = await onSave(name.trim())

        if (success) {
          setName('')
        }

      }}
      className="rounded-xl border border-slate-200 bg-white p-4"
    >

      <h3 className="mb-3 font-semibold text-uci-blue">
        Save this academic plan
      </h3>

      <div className="flex flex-col gap-2 sm:flex-row">

        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g. My graduation plan"
          aria-label="Academic plan name"
          maxLength={120}
          required
          disabled={saving}
          className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-uci-light-blue"
        />

        <button
          type="submit"
          disabled={disabled || saving || !name.trim()}
          className="flex items-center justify-center gap-2 rounded-lg bg-uci-blue px-4 py-2 text-sm font-semibold text-white hover:bg-uci-light-blue disabled:opacity-50"
        >

          <Save size={16} />

          {saving ? 'Saving...' : 'Save plan'}

        </button>

      </div>

      {disabled && (
        <p className="mt-2 text-xs text-amber-600">
          Generate a plan with your current settings before saving.
        </p>
      )}

    </form>
  )
}
