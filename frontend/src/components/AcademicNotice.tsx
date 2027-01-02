
import {
  BookOpen,
  ExternalLink,
  Info,
} from 'lucide-react'


export default function AcademicNotice() {

  return (

    <section
      aria-label="Academic planning limitations"
      className="border-b border-amber-200 bg-amber-50"
    >

      <div className="mx-auto max-w-7xl px-6 py-4">

        <div className="flex items-start gap-3">

          <Info
            size={20}
            className="mt-0.5 shrink-0 text-amber-700"
            aria-hidden="true"
          />

          <div>

            <h2 className="text-sm font-semibold text-amber-900">

              Independent academic planning tool

            </h2>

            <p className="mt-1 text-xs leading-relaxed text-amber-800">

              AnteaterPlan uses a partial demonstration
              catalog. Course prerequisites, degree
              requirements, and quarter availability
              may be incomplete or inaccurate.
              Generated plans are not official
              graduation evaluations.

            </p>

            <details className="mt-2">

              <summary className="cursor-pointer text-xs font-semibold text-amber-900">

                Planning limitations and official resources

              </summary>

              <div className="mt-3 space-y-3 text-xs leading-relaxed text-amber-800">

                <ul className="list-disc space-y-1 pl-5">

                  <li>

                    Future course offerings and seat
                    availability are not guaranteed.

                  </li>

                  <li>

                    General education requirements,
                    minimum grades, transfer credits,
                    and enrollment restrictions may
                    not be represented.

                  </li>

                  <li>

                    Major and minor overlap restrictions
                    are not fully modeled.

                  </li>

                  <li>

                    The scheduling algorithm does not
                    guarantee the shortest possible
                    graduation timeline.

                  </li>

                  <li>

                    AnteaterPlan is not affiliated with
                    or endorsed by UC Irvine.

                  </li>

                </ul>

                <div className="flex flex-wrap gap-4">

                  <a
                    href="https://catalogue.uci.edu/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold underline"
                  >

                    <BookOpen size={14} />

                    UCI General Catalogue

                    <ExternalLink size={12} />

                  </a>

                  <a
                    href="https://www.reg.uci.edu/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold underline"
                  >

                    UCI Registrar

                    <ExternalLink size={12} />

                  </a>

                </div>

              </div>

            </details>

          </div>

        </div>

      </div>

    </section>

  )

}
