import type { Metadata } from 'next'
import Link from 'next/link'
import { siteConfig } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Method',
  description:
    'The sources, scoring approach, safeguards and limits behind a Terrafact assessment, together with the engine version used.',
  alternates: { canonical: '/methodology' },
}

export default function MethodologyPage() {
  return (
    <div className="prose-legal">
      <p className="label-note">
        Engine {siteConfig.version} · {siteConfig.updated}
      </p>
      <h1 className="mt-2 font-sheet text-3xl leading-tight text-ink sm:text-[2.1rem]">Method</h1>
      <p className="mt-4 text-base leading-relaxed text-ink-soft">
        An assessment reports measured indicators, a feasibility verdict, a ranked crop screen and a written
        interpretation. This note describes where each comes from and where the method stops.
      </p>

      <h2>Sources</h2>
      <p>
        Soil properties are read from a global soil property model compiled from field samples and remote sensing.
        Climate figures are normals calculated from a reanalysis record of past daily weather. Elevation comes from a
        digital elevation model. Map imagery is supplied under licence by a commercial tile service, and place names by
        OpenStreetMap. Each indicator in a report carries its source.
      </p>
      <p>
        The environmental sources are models. Soil is estimated at a resolution measured in hectares rather than metres,
        and describes the soil profile in general terms. It does not describe the condition of a particular field in a
        particular season.
      </p>

      <h2>Scoring</h2>
      <p>
        Each crop in the catalogue carries two ranges for the factors that determine where it can be grown: a tolerated
        range, outside which the crop fails, and an optimal range, within which it performs best. pH, altitude, annual
        rainfall and mean temperature are treated this way. Slope has a limit beyond which cultivation requires
        earthworks. Drainage is assessed against the crop's sensitivity to waterlogging. Annual crops also carry a
        seasonal water requirement, measured against the rainfall of the best matching period in the climate record.
      </p>
      <p>
        A measured value is converted into a score for each factor according to its position relative to the range. The
        factor scores are combined with a limiting-factor weighting, in which the weakest factor contributes more to the
        result than the average. A site is therefore not made suitable by favourable readings elsewhere when one
        constraint rules the crop out. The result is a class, from highly suitable to not suitable, and the constraint
        responsible is named.
      </p>
      <p>
        The ranges and the weighting are maintained by Alethevis and are not published in full. Questions about a
        particular result can be raised through the <Link href="/contact">contact form</Link>.
      </p>

      <h2>Safeguards</h2>
      <p>
        Before scoring, the boundary is resolved to a country and region so that the assessment names the actual
        location. A boundary over water is refused, with the reason. A boundary larger than a single farm or estate is
        refused. A feasibility check then considers rainfall, heat, frost, slope, soil reaction and area. Where it
        concludes that cultivation is not viable, no crop ranking is presented.
      </p>

      <h2>Interpretation</h2>
      <p>
        The written sections are produced by a language model from the measured values and the crop screen. The model is
        instructed to use the supplied figures exactly and not to introduce prices or yields. It remains a model and can
        misjudge emphasis. The measured values are the evidence; the text explains them.
      </p>

      <h2>Limits</h2>
      <p>An assessment does not establish:</p>
      <ul>
        <li>effective soil depth, stoniness, salinity or nutrient status;</li>
        <li>water rights, borehole yield or the reliability of an irrigation supply;</li>
        <li>microclimate, frost pockets, wind exposure or field-scale drainage;</li>
        <li>pest and disease history, or previous chemical use;</li>
        <li>market access, prices, labour or establishment costs;</li>
        <li>yield or profit.</li>
      </ul>

      <h2>Validation and version</h2>
      <p>
        The ranges are drawn from published crop requirement tables and reviewed against regions with well-documented
        agriculture. The engine is tested against contrasting environments: dry lowlands, humid highlands, coastal and
        arid sites. It has not been validated by field trials plot by plot. Where a result disagrees with observation,
        that is the most useful feedback we can receive.
      </p>
      <p>
        Every assessment records the engine version and date, and every report prints them. When the method changes, the
        version changes. To report an error or question a result, use the{' '}
        <Link href="/contact">contact form</Link> and quote the reference code at the top of the sheet.
      </p>
    </div>
  )
}
