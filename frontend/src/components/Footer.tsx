
import StorageNotice from './StorageNotice'


export default function Footer() {

  return (

    <footer className="mt-12 border-t border-slate-200 bg-white">

      <div className="mx-auto max-w-7xl px-6 py-8">

        <div className="grid gap-6 md:grid-cols-2">

          <div>

            <h2 className="font-semibold text-uci-blue">

              AnteaterPlan

            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-600">

              An independent academic planning
              software project for UC Irvine students.

            </p>

            <a
              href="https://github.com/Aliwafaie1/AnteaterPlan"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-sm font-medium text-uci-light-blue hover:underline"
            >

              View source code on GitHub

            </a>

          </div>

          <StorageNotice />

        </div>

      </div>

    </footer>

  )

}
