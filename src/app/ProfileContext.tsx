import { profileFor, sources } from "../profile"
import type { Leaders } from "../industries"
import styles from "./ProfileContext.module.css"

const count = new Intl.NumberFormat("en-US")

function povertyRate(value: { percent: number; margin90: number } | null) {
  return value
    ? <strong>{value.percent.toFixed(1)}% ± {value.margin90.toFixed(1)} points</strong>
    : "unavailable"
}

export default function ProfileContext({ code, expanded, toggle, leaders }: {
  leaders?: Leaders
  code: string
  expanded: boolean
  toggle: () => void
}) {
  const profile = profileFor(code)
  if (!profile) return <p>Profile unavailable for this place.</p>

  const { name, area, industry, largestCovered, stateJobs, usJobs, gapPoints,
    missingIndustries, missingLocal, missingUS, poverty, usPoverty, overlap } = profile
  const { qcew, acs } = sources

  return (
    <div role="region" aria-label={name + " jobs and poverty"} className={styles.profile}>
      <h3>Annual average private jobs in {name} · {qcew.year}</h3>
      {leaders && <>
        <p>Largest disclosed industries by share of private jobs</p>
        {leaders[area]?.map(({name, share}) => <div className="metric" key={name}>
          <span>{name}</span><b>{share.toFixed(2)}%</b>
        </div>)}
        <h3>How does {name} compare with the US?</h3>
      </>}
      {stateJobs && industry ? (
        <>
          <p>
            <strong>{industry}</strong> accounted for <strong>{count.format(stateJobs.count)} jobs</strong>
            {" "}in {name}, or <strong>{stateJobs.share.toFixed(2)}%</strong> of private jobs.
            {usJobs
              ? <> The US share was <strong>{usJobs.share.toFixed(2)}%</strong>.</>
              : " The US share is unavailable."}
            {gapPoints != null && (
              <> The difference from the US was <strong>{gapPoints > 0 ? "+" : ""}{gapPoints.toFixed(2)} percentage points</strong>.</>
            )}
          </p>
          <details key={code} open={expanded}>
            <summary onClick={(event) => { event.preventDefault(); toggle() }}>How common are {industry.toLowerCase()} jobs?</summary>
            <p>
              In {name}, {count.format(stateJobs.count)} of {count.format(stateJobs.total)}
              {" "}private jobs were in {industry.toLowerCase()}.
              {usJobs && <> Across the US, it was {count.format(usJobs.count)} of{" "}
                {count.format(usJobs.total)} private jobs.</>}
            </p>
            <p>
              {largestCovered
                ? "This was the largest local industry with available figures. No comparable industry had both at least 5% of local private jobs and a higher share than in the US."
                : "Among comparable industries with at least 5% of local private jobs, this one had the largest lead over the US share."}
            </p>
            {missingIndustries.length > 0 && (
              <p>Figures for {name} are unavailable for {missingIndustries.join(", ").toLowerCase()}.</p>
            )}
          </details>
        </>
      ) : <p>Industry figures are unavailable for {name}.</p>}
      {(missingLocal > 0 || missingUS > 0) && (
        <p className={styles.note}>
          Missing or withheld figures could change the selection.
          {missingLocal > 0 && <> {name} lacks data for {missingLocal} of 19 industries.</>}
          {missingUS > 0 && <> The US lacks data for {missingUS} of 19 industries.</>}
        </p>
      )}
      <p className={styles.note}>
        <a href={qcew.url.replace("{}", area)} rel="noreferrer">BLS QCEW</a>
        {" · "}<a href={qcew.url.replace("{}", "US")} rel="noreferrer">US data</a>
        {" · "}Annual averages for private jobs covered by unemployment insurance.
        Jobs are counted where people work. One person can hold several jobs. Econ Atlas calculated the shares and selected the industry.
      </p>

      <h3>People below the poverty level · {acs.year}</h3>
      <div className={styles.rates}>
        <p>{name} {povertyRate(poverty)}</p>
        <p>US {povertyRate(usPoverty)}</p>
      </div>
      <p className={styles.note}>
        <a href={acs.url} rel="noreferrer">Census ACS 1-year · {acs.table}</a>
        {" · "}Econ Atlas calculated the share below the poverty level among people whose poverty status was determined for the past 12 months.
        {poverty || usPoverty ? " The ± values are approximate 90% margins of error in percentage points." : ""}
        {overlap && " The ranges overlap or touch, so the comparison is inconclusive."}
        {overlap === false && " The US includes this place, so these estimates alone cannot establish a statistically significant difference."}
      </p>
    </div>
  )
}
