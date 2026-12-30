import profile from '../data/profile.json'
import Company from '../shared/Company'
import { Climber, Promoted, RoleText } from '../shared/Role'
import { animateIn } from '../shared/env'
import { NEXT, firms, useCareer } from '../shared/useCareer'
import { useFirstView } from '../shared/useFirstView'

const { degree, school, period } = profile.education
/** The empty step for the next team is a bit narrower than a role. */
const NEXT_WIDTH = 0.7
const COLUMNS = {
  '--firms': firms.length,
  '--units': NEXT + NEXT_WIDTH,
  gridTemplateColumns: [...firms.map((firm) => firm.roles.length), NEXT_WIDTH].map((width) => `minmax(0, ${width}fr)`).join(' '),
}

const firmOf = (step) => {
  const index = firms.findIndex((firm) => firm.roles.some((role) => role.step === step))
  return index < 0 ? firms.length : index
}

/** The slide to the next step is CSS. On top of it he hops, and the step gives a little when he lands. */
function hop(root, tread, by) {
  const lean = Math.sign(by) * 5
  animateIn(
    root.querySelectorAll('.climber > span'),
    [
      { transform: 'none', easing: 'cubic-bezier(.2,.7,.4,1)' },
      { transform: `translateY(-26px) rotate(${lean}deg)`, offset: 0.42, easing: 'cubic-bezier(.6,0,.9,.6)' },
      { transform: 'scale(1.06, .92)', offset: 0.76, easing: 'ease-out' },
      { transform: 'none' },
    ],
    { duration: 480, easing: 'linear' },
  )
  animateIn([tread], [{ translate: '0 0' }, { translate: '0 4px' }, { translate: '0 0' }], { duration: 220, delay: 350 })
}

export default function Experience() {
  const { rootRef, step, stepProps, choose, play } = useCareer(hop)
  const climbRef = useFirstView(play)
  const email = stepProps(NEXT)

  return (
    <section className="sec" id="experience" ref={rootRef}>
      <h2 className="big">Experience</h2>
      <p className="lead">Where I have worked, step by step.</p>
      <div className="climb" ref={climbRef} style={{ ...COLUMNS, '--step': step, '--firm': firmOf(step) }}>
        <div className="climber" aria-hidden="true">
          <span>
            <Climber />
          </span>
        </div>
        {firms.map((firm) => (
          <article key={firm.company} className="firm">
            <div className="treads" style={{ '--roles': firm.roles.length }}>
              {firm.roles.map((role) => (
                <button key={role.step} type="button" className="tread" style={{ '--at': role.step }} aria-pressed={role.step === step} {...stepProps(role.step)}>
                  {role.isPromotion && <Promoted size={18} />}
                  <span className="when">{role.when}</span>
                  <RoleText role={role} />
                </button>
              ))}
            </div>
            <Company firm={firm} />
          </article>
        ))}
        <div className={step === NEXT ? 'tread yours is-on' : 'tread yours'} style={{ '--at': NEXT }} data-tread={email['data-tread']} onPointerEnter={email.onPointerEnter}>
          <span className="when">Next</span>
          <span className="role">Your team</span>
          <a className="btn" href={`mailto:${profile.email}`} onFocus={() => choose(NEXT)}>
            Email me
          </a>
        </div>
      </div>
      <p className="study">
        {degree}, {school}, {period}
      </p>
    </section>
  )
}
