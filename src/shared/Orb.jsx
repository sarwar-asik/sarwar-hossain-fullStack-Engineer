/** The AI character. Its size follows the font size of the element around it. */
export default function Orb({ className = '', size }) {
  return (
    <span className={`orb ${className}`} style={{ fontSize: size }} aria-hidden="true">
      <span className="eye el" />
      <span className="eye er" />
    </span>
  )
}
