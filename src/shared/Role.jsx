import Icon from './Icon'
import Picture from './Picture'
import { PORTRAIT, PORTRAIT_SIZES } from './portrait'

/** Sarwar, standing on a step. The same file as the big portrait, so it is not loaded twice. */
export function Climber() {
  return <Picture name={PORTRAIT} sizes={PORTRAIT_SIZES} />
}

export function Promoted({ size }) {
  return (
    <span className="promoted">
      <Icon name="up" size={size} weight={2.8} />
      Promoted
    </span>
  )
}

/** What a step says: the title and three things done. */
export function RoleText({ role }) {
  return (
    <>
      <span className="role">{role.title}</span>
      {role.did.map((deed) => (
        <span key={deed} className="deed">
          {deed}
        </span>
      ))}
    </>
  )
}
