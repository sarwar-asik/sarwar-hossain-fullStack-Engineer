/** Always on screen. On phones it sits just above the bottom navigation. */
export default function AskButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      className="btn btn-brand fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-4 z-30 rounded-full shadow-lg shadow-black/25 lg:bottom-8 lg:right-8"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className="size-6" aria-hidden="true">
        <path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
        <path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01" strokeWidth={2.6} />
      </svg>
      Ask my AI
    </button>
  )
}
