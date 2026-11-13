'use client'

import Link from 'next/link'
import { useState } from 'react'
import { track } from '@vercel/analytics/react'
import type { AnalysisWarning, ParcelAnalysis, WorkerStage } from '../lib/spatial/types'
import type { CropAssessment } from '../lib/agronomy/suitability'
import { formatDMS } from '../lib/spatial/geometry'
import { buildReport, downloadReport } from '../lib/report/pdf'
import IndicatorTable from './IndicatorTable'
import SuitabilityTable from './SuitabilityTable'
import Narrative from './Narrative'

export type SheetStatus = 'empty' | 'working' | 'ready' | 'error'

const STAGES: { id: WorkerStage; label: string }[] = [
  { id: 'geometry', label: 'Parcel geometry' },
  { id: 'terrain', label: 'Elevation and slope' },
  { id: 'soil', label: 'Soil profile' },
  { id: 'climate', label: 'Climate normals' },
  { id: 'scoring', label: 'Suitability scoring' },
]

const stageLabel = (id: WorkerStage) => STAGES.find((s) => s.id === id)?.label ?? 'Data'

function StageList({ activeIndex }: { activeIndex: number }) {
  return (
    <ol className="space-y-2.5">
      {STAGES.map((s, i) => {
        const state = activeIndex > i ? 'done' : activeIndex === i ? 'active' : 'pending'
        return (
          <li
            key={s.id}
            className="stage-row flex items-center gap-3 text-sm"
            style={{ animationDelay: `${i * 70}ms` }}
          >
            <span className="relative flex h-3 w-3 shrink-0 items-center justify-center" aria-hidden>
              {state === 'done' ? (
                <svg
                  viewBox="0 0 12 12"
                  className="h-3 w-3 text-field"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2.4 6.3 4.9 8.7 9.6 3.5" />
                </svg>
              ) : (
                <>
                  {state === 'active' && <span className="absolute inset-0 animate-ping rounded-full bg-nitisol/25" />}
                  <span className={`h-1.5 w-1.5 rounded-full ${state === 'active' ? 'bg-nitisol' : 'bg-rule'}`} />
                </>
              )}
            </span>
            <span className={state === 'pending' ? 'text-ink-faint' : 'text-ink-soft'}>{s.label}</span>
          </li>
        )
      })}
    </ol>
  )
}

/**
 * A quiet, document-like progress mark: the parcel outline traces itself, a
 * survey line sweeps across it, and the sample points appear one by one. It is
 * decorative, so it is hidden from assistive technology; the stage list and the
 * live region carry the real progress information.
 */
function SurveyTrace() {
  const outline = '46,98 46,42 118,20 214,50 214,98 128,110'
  const points: [number, number][] = [
    [92, 72],
    [126, 58],
    [168, 70],
    [146, 92],
    [192, 80],
  ]

  return (
    <svg viewBox="0 0 260 124" className="h-auto w-[190px]" aria-hidden focusable="false">
      <polygon
        points={outline}
        fill="none"
        stroke="#C4BEAE"
        strokeWidth="1"
        strokeLinejoin="round"
        className="survey-line"
      />
      <polygon
        points={outline}
        fill="rgba(138,60,34,0.05)"
        stroke="#8A3C22"
        strokeWidth="1.4"
        strokeLinejoin="round"
        className="survey-line-inner"
      />
      <line x1="34" y1="24" x2="228" y2="24" stroke="#8A3C22" strokeOpacity="0.45" strokeWidth="1" className="survey-scan" />
      {points.map(([cx, cy], i) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r="2.3"
          fill="#4E6636"
          className="survey-dot"
          style={{ animationDelay: `${i * 300}ms` }}
        />
      ))}
    </svg>
  )
}

interface Props {
  status: SheetStatus
  stage: WorkerStage | null
  warnings: AnalysisWarning[]
  error: string | null
  analysis: ParcelAnalysis | null
  assessments: CropAssessment[]
  narrative: string
  narrativeStreaming: boolean
  onRetry: () => void
}

export default function EvaluationSheet({
  status,
  stage,
  warnings,
  error,
  analysis,
  assessments,
  narrative,
  narrativeStreaming,
  onRetry,
}: Props) {
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState<string | null>(null)

  const handleExport = async () => {
    if (!analysis) return
    setExporting(true)
    setExportError(null)
    try {
      const blob = await buildReport({ analysis, assessments, narrative })
      downloadReport(blob, analysis.reference)
      track('report_downloaded', { feasibility: analysis.feasibility.level })
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'The report could not be generated.')
    } finally {
      setExporting(false)
    }
  }

  const activeIndex = stage ? STAGES.findIndex((s) => s.id === stage) : -1
  const locationLabel = analysis?.location?.resolved
    ? [analysis.location.place, analysis.location.admin1, analysis.location.country].filter(Boolean).join(', ') ||
      'Location not identified'
    : 'Location not identified'

  return (
    <aside className="sheet-surface relative flex h-full flex-col shadow-sheet">
      {status === 'working' && (
        <div className="absolute inset-x-0 top-0 h-[2px] overflow-hidden bg-rule/30" aria-hidden>
          <div className="progress-hairline h-full w-1/3 bg-nitisol/70" />
        </div>
      )}

      {status === 'empty' && (
        <div className="flex flex-1 flex-col justify-end p-7">
          <h2 className="max-w-[22ch] font-sheet text-[26px] leading-[1.15] text-ink">
            Trace a boundary and this sheet fills in.
          </h2>
          <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-ink-soft">
            Terrafact measures soil, terrain and climate for the exact area you draw, screens more than seventy crops
            against published requirement ranges, and writes up what the numbers mean.
          </p>
          <ol className="mt-7 space-y-3">
            {['Draw the parcel on the map', 'Indicators are sampled and scored', 'Download the assessment'].map(
              (step, i) => (
                <li key={step} className="flex gap-3 text-sm text-ink-soft">
                  <span className="mt-[2px] text-micro text-ink-faint">{i + 1}</span>
                  {step}
                </li>
              ),
            )}
          </ol>
        </div>
      )}

      {status === 'error' && (
        <div className="flex flex-1 flex-col justify-center gap-4 p-7">
          <h2 className="font-sheet text-xl text-ink">The assessment stopped</h2>
          <p className="max-w-[46ch] text-sm leading-relaxed text-ink-soft">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="w-fit rounded-sheet bg-nitisol px-4 py-2 text-sm text-linen-pale transition-colors hover:bg-nitisol-deep"
          >
            Run it again
          </button>
        </div>
      )}

      {(status === 'working' || status === 'ready') && !analysis && (
        <div
          className="flex flex-1 flex-col justify-center gap-8 p-7"
          aria-live="polite"
          aria-busy="true"
        >
          <SurveyTrace />
          <div>
            <h2 className="font-sheet text-xl text-ink">Reading the land…</h2>
            <p className="mt-2 max-w-[40ch] text-sm leading-relaxed text-ink-soft">
              Sampling terrain, soil and ten years of climate across the boundary you drew.
            </p>
          </div>
          <StageList activeIndex={activeIndex} />
        </div>
      )}

      {(status === 'working' || status === 'ready') && analysis && (
        <>
          <header className="border-b border-rule px-7 pb-5 pt-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-sheet text-[52px] leading-[0.9] text-ink">{analysis.parcel.areaHa.toFixed(2)}</p>
                <p className="mt-1 text-sm text-ink-soft">
                  hectares · {analysis.parcel.areaAcres.toFixed(2)} acres
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-ink">{analysis.reference}</p>
                <p className="label-note mt-1">
                  {new Date(analysis.generatedAt).toLocaleDateString('en-GB', { dateStyle: 'medium' })}
                </p>
              </div>
            </div>
            <p className="label-note mt-4">
              {formatDMS(analysis.parcel.centroid[1], 'lat')} &nbsp; {formatDMS(analysis.parcel.centroid[0], 'lon')}
              &nbsp;·&nbsp; {Math.round(analysis.parcel.perimeterM)} m perimeter
            </p>
            <p className="label-note mt-1">{locationLabel}</p>
          </header>

          <div className="flex-1 space-y-8 overflow-y-auto px-7 py-6">
            {status === 'working' && <StageList activeIndex={activeIndex} />}

            {analysis.feasibility.level !== 'viable' && (
              <div
                className={`border-l-2 pl-3 ${analysis.feasibility.level === 'not-viable' ? 'border-nitisol' : 'border-ochre'}`}
              >
                <p className="text-sm text-ink">{analysis.feasibility.headline}</p>
                <ul className="mt-1 space-y-1">
                  {analysis.feasibility.reasons.map((reason) => (
                    <li key={reason} className="label-note">
                      {reason}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {warnings.length > 0 && (
              <div className="border-l-2 border-ochre pl-3">
                <p className="text-sm text-ink">Partial data</p>
                {warnings.map((w) => (
                  <p key={`${w.stage}-${w.message}`} className="label-note mt-1">
                    <span className="uppercase tracking-[0.1em]">{stageLabel(w.stage)}: </span>
                    {w.message}
                  </p>
                ))}
                <p className="label-note mt-2">Everything else in this assessment is unaffected.</p>
              </div>
            )}

            <IndicatorTable analysis={analysis} />

            {analysis.feasibility.level === 'not-viable' ? (
              <p className="border-l-2 border-rule pl-3 text-sm leading-relaxed text-ink-soft">
                No crop ranking is meaningful for this site. The constraints above have to be resolved before a
                planting decision exists.
              </p>
            ) : (
              assessments.length > 0 && <SuitabilityTable assessments={assessments} />
            )}

            {(narrative || narrativeStreaming) && <Narrative text={narrative} streaming={narrativeStreaming} />}
          </div>

          <footer className="border-t border-rule px-7 py-4">
            <button
              type="button"
              onClick={handleExport}
              disabled={exporting || status !== 'ready'}
              className="w-full rounded-sheet bg-nitisol px-4 py-3 text-sm text-linen-pale transition-colors hover:bg-nitisol-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              {exporting ? 'Building the report…' : 'Download assessment'}
            </button>
            {exportError && <p className="label-note mt-2 text-nitisol">{exportError}</p>}
          </footer>
        </>
      )}

      <nav
        aria-label="Site information"
        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-rule/60 px-7 py-3"
      >
        <p className="text-micro text-ink-faint">Measured data, modelled interpretation.</p>
        <div className="flex items-center gap-4">
          <Link href="/methodology" className="sheet-link">
            How results are made
          </Link>
          <Link href="/privacy" className="sheet-link">
            Privacy
          </Link>
          <Link href="/dmca" className="sheet-link">
            DMCA
          </Link>
        </div>
      </nav>
    </aside>
  )
}
