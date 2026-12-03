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

function StageList({
  activeIndex,
  measured,
}: {
  activeIndex: number
  measured: Partial<Record<WorkerStage, string>>
}) {
  return (
    <ol className="mt-5 border-t border-rule/70">
      {STAGES.map((s, i) => {
        const state = activeIndex > i ? 'complete' : activeIndex === i ? 'in progress' : 'queued'
        const detail = measured[s.id]
        return (
          <li key={s.id} className="border-b border-rule/50 py-2">
            <div className="flex items-baseline justify-between gap-4">
              <span className={state === 'queued' ? 'text-ink-faint' : 'text-ink-soft'}>
                <span className="mr-3 text-micro tabular-nums text-ink-faint">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-sm">{s.label}</span>
              </span>
              <span
                className={`text-micro uppercase tracking-[0.12em] ${
                  state === 'in progress' ? 'text-nitisol' : 'text-ink-faint'
                }`}
              >
                {state}
              </span>
            </div>
            {detail && <p className="mt-1 pl-8 text-micro tabular-nums text-ink-faint">{detail}</p>}
          </li>
        )
      })}
    </ol>
  )
}

interface Props {
  status: SheetStatus
  stage: WorkerStage | null
  warnings: AnalysisWarning[]
  measured: Partial<Record<WorkerStage, string>>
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
  measured,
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
  const completed = Math.max(0, activeIndex)
  const progress = activeIndex < 0 ? 0 : ((activeIndex + 1) / STAGES.length) * 100
  const locationLabel = analysis?.location?.resolved
    ? [analysis.location.place, analysis.location.admin1, analysis.location.country].filter(Boolean).join(', ') ||
      'Location not identified'
    : 'Location not identified'

  return (
    <aside className="sheet-surface relative flex h-full flex-col shadow-sheet">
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
        <div className="flex flex-1 flex-col justify-between p-7" aria-live="polite" aria-busy="true">
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <p className="label-note">Assessment in progress</p>
              <p className="text-micro tabular-nums text-ink-faint">
                {String(Math.max(1, activeIndex + 1)).padStart(2, '0')} / {String(STAGES.length).padStart(2, '0')}
              </p>
            </div>
            <h2 className="mt-3 font-sheet text-xl text-ink">Reading the land</h2>
            <p className="mt-2 max-w-[38ch] text-sm leading-relaxed text-ink-soft">
              Soil, terrain and ten years of climate are being measured for the boundary you drew.
            </p>
          </div>

          <div className="mt-10">
            <div className="h-px w-full bg-rule" aria-hidden>
              <div
                className="h-px bg-nitisol transition-[width] duration-[900ms] ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="label-note mt-2">
              {completed} of {STAGES.length} stages complete
            </p>
            <StageList activeIndex={activeIndex} measured={measured} />
          </div>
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
            {status === 'working' && <StageList activeIndex={activeIndex} measured={measured} />}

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
