import { useRef } from 'react'
import { gsap, SplitText, useGSAP } from '../lib/gsap'
import { stats } from '../data/portfolio'
import SectionHeading from '../components/SectionHeading'
import './About.css'

export default function About() {
  const root = useRef(null)

  useGSAP(
    () => {
      // Words light up one by one as the paragraph scrolls through the viewport.
      SplitText.create('.about__statement', {
        type: 'words',
        autoSplit: true,
        onSplit: (self) =>
          gsap.fromTo(
            self.words,
            { opacity: 0.14 },
            {
              opacity: 1,
              stagger: 0.1,
              ease: 'none',
              scrollTrigger: { trigger: '.about__statement', start: 'top 78%', end: 'bottom 45%', scrub: true },
            },
          ),
      })

      gsap.from('.about__aside > *', {
        y: 30,
        opacity: 0,
        stagger: 0.12,
        scrollTrigger: { trigger: '.about__aside', start: 'top 85%' },
      })

      // Count each stat up from zero when the row comes into view.
      gsap.utils.toArray('.stat').forEach((el, i) => {
        const num = el.querySelector('.stat__num')
        const { value, decimals = 0 } = stats[i]
        const obj = { v: 0 }
        const trigger = { trigger: '.about__stats', start: 'top 85%' }
        gsap.from(el, { y: 50, opacity: 0, duration: 1, delay: i * 0.1, scrollTrigger: trigger })
        gsap.from(el.querySelector('.stat__bar'), { scaleX: 0, duration: 1.4, delay: i * 0.1, ease: 'power3.inOut', scrollTrigger: trigger })
        gsap.to(obj, {
          v: value,
          duration: 2,
          delay: i * 0.1,
          ease: 'power2.out',
          scrollTrigger: trigger,
          onUpdate: () => {
            num.textContent = obj.v.toFixed(decimals)
          },
        })
      })
    },
    { scope: root },
  )

  return (
    <section id="about" className="section about" ref={root}>
      <div className="container">
        <SectionHeading index="01" label="About">
          Code to cloud, <em>end to end.</em>
        </SectionHeading>

        <div className="about__grid">
          <p className="about__statement">
            I&apos;m a Software Development Engineer who ships production-ready mobile and web apps, from multilingual AI
            transcription to real-time robotic control. I work across the full stack and care about software that is
            scalable, secure, and solves a real business problem.
          </p>

          <div className="about__aside">
            <p>
              Day to day that means React Native and React on the front, Node.js and Django behind them, and RAG
              pipelines with LLM APIs when a product needs to think. I take it all the way to production with Docker, AWS
              and CI/CD.
            </p>
            <p>
              I&apos;m finishing a B.E. in Computer Science (Cyber Security) in Coimbatore, which is why security is
              part of the design and not an afterthought.
            </p>
          </div>
        </div>

        <ul className="about__stats">
          {stats.map((s) => (
            <li className="stat" key={s.label}>
              <i className="stat__bar" aria-hidden="true" />
              <span className="stat__value">
                <span className="stat__num">{s.value}</span>
                <span className="accent">{s.suffix}</span>
              </span>
              <span className="stat__label mono">{s.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
