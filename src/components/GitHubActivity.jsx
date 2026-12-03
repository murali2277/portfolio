import { useEffect, useMemo, useRef, useState } from 'react'
import { FiArrowUpRight } from 'react-icons/fi'
import { gsap, useGSAP } from '../lib/gsap'
import './GitHubActivity.css'

const USER = 'murali2277'
const API = `https://github-contributions-api.jogruber.de/v4/${USER}?y=last`
const SNAKE = `https://raw.githubusercontent.com/${USER}/portfolio/output/github-snake-dark.svg`
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const PLACEHOLDER_WEEKS = 53

const fmtDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

// Turn the API's flat day list into week columns (Sunday first) plus headline stats.
function shape(days) {
  const pad = new Date(`${days[0].date}T00:00:00`).getDay()
  const cells = [...Array(pad).fill(null), ...days]
  const weeks = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))

  // Label the column that contains the 1st of each month.
  const months = weeks.map((week) => {
    const first = week.find((d) => d && d.date.endsWith('-01'))
    return first ? MONTHS[Number(first.date.slice(5, 7)) - 1] : ''
  })

  let longest = 0
  let run = 0
  let best = days[0]
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0
    longest = Math.max(longest, run)
    if (d.count > best.count) best = d
  }
  const perMonth = {}
  for (const d of days) perMonth[d.date.slice(0, 7)] = (perMonth[d.date.slice(0, 7)] ?? 0) + d.count
  const [busyKey, busyCount] = Object.entries(perMonth).sort((a, b) => b[1] - a[1])[0]
  const busyLabel = `${MONTHS[Number(busyKey.slice(5)) - 1]} ${busyKey.slice(0, 4)}`

  return {
    weeks,
    months,
    stats: [
      { label: 'Longest streak', value: longest, suffix: ' days' },
      { label: 'Active days', value: days.filter((d) => d.count > 0).length, suffix: '' },
      { label: `Busiest month · ${busyLabel}`, value: busyCount, suffix: '' },
      { label: `Best day · ${fmtDate(best.date)}`, value: best.count, suffix: '' },
    ],
  }
}

export default function GitHubActivity() {
  const root = useRef(null)
  const tip = useRef(null)
  const [data, setData] = useState(null) // { total, days }
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const ctrl = new AbortController()
    fetch(API, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((json) => {
        if (!json?.contributions?.length) throw new Error('No contribution data')
        setData({ total: json.total?.lastYear ?? 0, days: json.contributions })
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setFailed(true)
      })
    return () => ctrl.abort()
  }, [])

  const view = useMemo(() => (data ? shape(data.days) : null), [data])
  const weeks = view?.weeks ?? Array.from({ length: PLACEHOLDER_WEEKS }, () => Array(7).fill(null))

  useGSAP(
    () => {
      const trigger = { trigger: root.current, start: 'top 80%' }
      const tl = gsap.timeline({ scrollTrigger: trigger })

      tl.fromTo(
        root.current,
        { clipPath: 'inset(0% 50% 0% 50% round 22px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 22px)', duration: 1.2, ease: 'power4.inOut' },
      ).from('.gh__head > *, .gh__stat', { y: 30, opacity: 0, stagger: 0.07, duration: 0.8 }, '-=0.5')

      if (!view) return

      // Cells pop in as a diagonal wave, top-left to bottom-right.
      tl.from(
        '.gh__grid .gh__cell',
        {
          scale: 0,
          opacity: 0,
          duration: 0.5,
          ease: 'back.out(2.5)',
          stagger: (_, el) => ((Number(el.dataset.w) || 0) + (Number(el.dataset.d) || 0)) * 0.018,
        },
        '-=0.6',
      )
        .fromTo(
          '.gh__scan',
          { xPercent: -100, opacity: 1 },
          { xPercent: 0, duration: 1.4, ease: 'power2.inOut' },
          '-=0.4',
        )
        .to('.gh__scan', { opacity: 0, duration: 0.3 })

      // Count the totals up alongside the wave.
      const counters = gsap.utils.toArray('[data-count]')
      counters.forEach((el) => {
        const end = Number(el.dataset.count)
        const obj = { v: 0 }
        tl.to(
          obj,
          {
            v: end,
            duration: 1.6,
            ease: 'power2.out',
            onUpdate: () => {
              el.textContent = Math.round(obj.v).toLocaleString('en-IN')
            },
          },
          1,
        )
      })
    },
    { scope: root, dependencies: [view], revertOnUpdate: true },
  )

  const showTip = (e) => {
    const cell = e.target.closest('.gh__cell[data-date]')
    const el = tip.current
    if (!cell || !el) return
    const n = Number(cell.dataset.n)
    el.textContent = `${n === 0 ? 'No' : n} contribution${n === 1 ? '' : 's'} · ${fmtDate(cell.dataset.date)}`
    const box = root.current.getBoundingClientRect()
    const r = cell.getBoundingClientRect()
    el.style.transform = `translate(${r.left + r.width / 2 - box.left}px, ${r.top - box.top - 10}px) translate(-50%, -100%)`
    el.classList.add('is-on')
  }
  const hideTip = () => tip.current?.classList.remove('is-on')

  return (
    <div className="gh" ref={root}>
      <div className="gh__head">
        <div>
          <p className="mono gh__label">GitHub activity</p>
          <h3 className="gh__title">
            <span className="accent" data-count={data?.total ?? 0}>
              {data ? data.total.toLocaleString('en-IN') : '—'}
            </span>{' '}
            contributions in the last year
          </h3>
        </div>
        <a className="gh__link" href={`https://github.com/${USER}`} target="_blank" rel="noreferrer">
          @{USER} <FiArrowUpRight />
        </a>
      </div>

      {failed ? (
        <img className="gh__snake" src={SNAKE} alt={`Contribution graph for ${USER}`} loading="lazy" />
      ) : (
        <>
          <ul className="gh__stats">
            {(view?.stats ?? []).map((s) => (
              <li className="gh__stat" key={s.label}>
                <span className="gh__stat-value">
                  <span data-count={s.value}>{s.value}</span>
                  <small>{s.suffix}</small>
                </span>
                <span className="mono gh__stat-label">{s.label}</span>
              </li>
            ))}
          </ul>

          <div className="gh__scroll">
            <div className="gh__graph" style={{ '--weeks': weeks.length }}>
              <div className="gh__months mono" aria-hidden="true">
                {(view?.months ?? []).map((m, i) => (
                  <span key={i}>{m}</span>
                ))}
              </div>
              <div
                className="gh__grid"
                onPointerOver={showTip}
                onPointerLeave={hideTip}
                role="img"
                aria-label={data ? `${data.total} contributions in the last year` : 'Loading contributions'}
              >
                {weeks.map((week, w) =>
                  Array.from({ length: 7 }, (_, d) => {
                    const day = week[d]
                    return (
                      <i
                        key={`${w}-${d}`}
                        className={`gh__cell${day ? ` l${day.level}` : ' is-empty'}`}
                        data-w={w}
                        data-d={d}
                        data-date={day?.date}
                        data-n={day?.count}
                      />
                    )
                  }),
                )}
                <span className="gh__scan" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="gh__legend mono" aria-hidden="true">
            Less
            {[0, 1, 2, 3, 4].map((l) => (
              <i key={l} className={`gh__cell l${l}`} />
            ))}
            More
          </div>
        </>
      )}
      <span className="gh__tip mono" ref={tip} aria-hidden="true" />
    </div>
  )
}
