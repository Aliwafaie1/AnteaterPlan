import { GraduationCap, GitBranch } from 'lucide-react'

export default function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-uci-blue p-3 text-uci-gold">
            <GraduationCap size={26} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-uci-blue">
              AnteaterPlan
            </h1>

            <p className="text-xs text-slate-500">
              Intelligent Academic Planning
            </p>
          </div>

        </div>

        <a
          href="https://github.com/Aliwafaie1/AnteaterPlan"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm hover:bg-slate-50"
        >
          <GitBranch size={18} />
          GitHub
        </a>

      </div>
    </header>
  )
}
