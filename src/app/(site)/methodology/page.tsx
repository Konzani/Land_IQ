import type { Metadata } from 'next'
import Link from 'next/link'
import { siteConfig } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Methodology',
  description:
    'How Terrafact produces an assessment: which public datasets are measured, how crop suitability is scored, what the written interpretation is, and what the method cannot tell you.',
  alternates: { canonical: '/methodology' },
}

export default function MethodologyPage() {
  return (
    <div className="prose-legal">
      <p className="label-note">
        Engine {siteConfig.version} · {siteConfig.updated}
      </p>
      <h1 className="mt-2 font-sheet text-3xl leading-tight text-ink sm:text-[2.1rem]">How these results are produced</h1>
      <p className="mt-4 text-base leading-relaxed text-ink-soft">
        An assessment you can act on has to survive the question &ldquo;how do you know?&rdquo;. This page explains the
        method, the data behind it, and the places where it stops being useful. It is deliberately a description of the
        reasoning rather than a recipe.
      </p>

      <h2>What an assessment contains</h2>
      <p>Four things, in order of how much you should trust them:</p>
      <ul>
        <li>
          <strong>Measured indicators</strong> — soil properties, terrain and climate normals for the exact area drawn.
          These are read from public datasets and carry their source.
        </li>
        <li>
          <strong>A feasibility verdict</strong> — a plain statement of whether cultivation is plausible at all, before
          any crop is considered.
        </li>
        <li>
          <strong>A crop screen</strong> — every crop in the catalogue scored and ranked, with the factor that holds each
          one back named.
        </li>
        <li>
          <strong>A written interpretation</strong> — prose generated from the measured values, which is commentary on
          the numbers rather than evidence in its own right.
        </li>
      </ul>

      <h2>Where the measurements come from</h2>
      <p>
        Three public datasets do almost all of the work: a global <strong>soil property model</strong> built from field
        samples and remote sensing, a <strong>reanalysis climate record</strong> compiled from weather observations into
        a consistent historical series, and a <strong>digital elevation model</strong>. Map imagery comes from a
        commercial tile service, and place names from OpenStreetMap. Attribution for each is shown in the map, in the
        site footer and in every report.
      </p>
      <p>
        All three are <em>models</em>. Soil in particular is estimated from sampling and covariates at a resolution
        measured in hectares, not metres, and it describes the soil profile in general terms — not the condition of your
        topsoil this season.
      </p>

      <h2>How suitability is scored</h2>
      <p>
        Each crop in the catalogue carries two agronomic envelopes for the factors that decide where it can be grown:
        what it can <em>tolerate</em>, and where it <em>performs best</em>. For pH, altitude, annual rainfall and
        temperature there is a tolerated range and an optimum band; slope has a ceiling beyond which cultivation needs
        earthworks; drainage is judged against how sensitive the crop is to waterlogging; and annual crops also carry a
        seasonal water requirement, compared against the rainfall of the best matching window in the parcel&rsquo;s own
        climate record.
      </p>
      <p>
        Each measured value is converted into a score for that factor. The scores are then combined using a
        <strong> limiting-factor weighting</strong>: the weakest factor carries more of the final result than the
        average, so a site is not rescued by three favourable measurements when one hard constraint rules the crop out.
        The result is expressed as a class — highly suitable through to not suitable — with the limiting factor named.
      </p>
      <p className="notice">
        The specific tolerance ranges and the weighting are curated agronomic data and are not published as a table. They
        are the product&rsquo;s own work, and we would rather discuss them with a practitioner — or a client questioning
        a result — than publish a specification that turns the tool into a template.
      </p>

      <h2>How the tool refuses nonsense</h2>
      <p>
        Before anything is scored, three checks run. The boundary is resolved to a location, so the assessment can name
        the actual country and region instead of assuming one. A boundary that falls over water is stopped, with the
        reason. A boundary far larger than any farm or estate is refused, because ranking crops across a region is not
        the same question. A feasibility verdict then considers rainfall, heat, frost, slope, soil reaction and area, and
        can conclude that cultivation is not viable — in which case no crop ranking is presented at all.
      </p>

      <h2>The written interpretation</h2>
      <p>
        The prose sections are written by a language model from the measured values and the engine ranking. It is
        instructed to use the figures exactly, not to invent prices or yields, to respect the engine&rsquo;s ranking, and
        to state plainly when a site is not viable. It is still a model: it can misjudge emphasis, overstate a
        conclusion, or read a marginal site too generously. The numbers are the evidence; the prose is an explanation of
        them.
      </p>

      <h2>What this assessment cannot tell you</h2>
      <ul>
        <li>Effective soil depth, stoniness, salinity or an actual nutrient analysis — only a site visit and laboratory samples establish these.</li>
        <li>Water rights, borehole yield, or the reliability of an irrigation supply.</li>
        <li>Microclimate, frost pockets, wind exposure or drainage paths at field scale.</li>
        <li>Pest and disease history, soil-borne problems, or previous herbicide use.</li>
        <li>Market access, prices, labour availability or the cost of establishment.</li>
        <li>Any guarantee of yield or profit. The classes describe physical fit, not financial outcome.</li>
      </ul>

      <h2>How we validate it</h2>
      <p>
        The envelopes are drawn from published crop requirement tables and reviewed against zones whose agriculture is
        well documented. The engine is exercised against contrasting environments — dry lowlands, humid highlands,
        coastal and arid sites — and a site that scores as viable in an environment known to be hostile is treated as a
        defect. What we have not done is field-trial validation plot by plot. If a result disagrees with what you see on
        the ground, that is exactly the feedback worth sending.
      </p>

      <h2>Version and corrections</h2>
      <p>
        Every assessment records the engine version and date, and every report prints them. When the method changes, the
        version changes, so two reports can always be compared honestly. To report an error or question a result, use
        the <Link href="/contact">contact form</Link> and include the reference code shown at the top of the sheet.
      </p>
    </div>
  )
}
