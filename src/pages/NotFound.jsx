import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="cloth binding min-h-dvh">
      <div className="bound flex min-h-dvh flex-col items-start justify-center gap-6">
        <h1 className="type-statement max-w-[12ch]">There is no record of that page.</h1>
        <p className="max-w-[40ch]">The address may be mistyped, or the page was part of the old site.</p>
        <Link to="/" className="btn btn-paper">Go to the home page</Link>
      </div>
    </main>
  )
}
