/** The companies' marks, redrawn for a small square. */
const LOGOS = {
  'Bright Future Soft': (
    <>
      <path fill="#0a66b5" d="M0 0h48v48H0z" />
      <path fill="#fff" d="M12.8 11.8h19.3l2.8 5-5.1 7.4 5.1 7.4-2.8 4.8H19v-4.8l9.8-.1-5.3-7.5 5.1-7.5H12.8zM12.8 18.9h11.9l-3.1 4.5h-8.8zM12.8 25h8.9l2.9 4.3h-7.1v7.1h-4.7z" />
    </>
  ),
  StarConnect: (
    <>
      <path fill="#fff" d="M0 0h48v48H0z" />
      <g transform="translate(4.6 6.6) scale(.7)" fill="#5f22bf">
        <path d="M29.6 22.6 3.6 31.8l10.7 3.8 5 9.7z" />
        <path d="M46.6 30.2 52.5 41l-12.3-2.9 4.2-3.8z" />
        <path d="M11.5 25.6A19.1 16.5 0 1 1 26 37.6" fill="none" stroke="#5f22bf" strokeWidth="4.9" />
      </g>
    </>
  ),
}

/** The plate under or above the roles at one company: who they are, their site, and where the work was. */
export default function Company({ firm: { company, url, joined, place, roles } }) {
  return (
    <div className="plate">
      {LOGOS[company] && (
        <svg className="logo" viewBox="0 0 48 48" aria-hidden="true">
          {LOGOS[company]}
        </svg>
      )}
      <div>
        <h3>{company}</h3>
        <a href={url} target="_blank" rel="noopener">
          {new URL(url).hostname.replace('www.', '')}
        </a>
      </div>
      <p>
        {/* With one role, its own dates say it already */}
        {roles.length > 1 && <span>Joined {joined}</span>}
        <span>{place}</span>
      </p>
    </div>
  )
}
