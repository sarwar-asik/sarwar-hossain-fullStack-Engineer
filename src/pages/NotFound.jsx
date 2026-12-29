import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="wrap flex min-h-dvh flex-col items-start justify-center gap-6">
      <h1 className="type-heading max-w-[16ch]">This page doesn’t exist.</h1>
      <p className="max-w-[40ch]">The address may be mistyped, or the page was part of the old site.</p>
      <Link to="/" className="btn btn-brand">Go to the home page</Link>
    </main>
  )
}
