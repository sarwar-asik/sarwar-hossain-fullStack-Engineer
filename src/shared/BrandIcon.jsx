/** Marks of the services Sarwar can be reached on, in their own colours. */
const MARKS = {
  Email: {
    viewBox: '56 90 400 330',
    square: false,
    shapes: (
      <>
        <path d="m76 190v171q0 30 30 30h52V190" fill="#4285f4" />
        <path d="m354 190v201h52q30 0 30-30V190" fill="#34a853" />
        <path d="m350 255v-106l28-21c24-18 58 2 58 30v32" fill="#fbbc04" />
        <path d="m154 249v-106l102 77 98-74v106l-98 74" fill="#ea4335" />
        <path d="m76 190v-32c0-29 34-48 58-30L158 146v106" fill="#c5221f" />
      </>
    ),
  },
  WhatsApp: {
    viewBox: '66 66 380 380',
    square: false,
    shapes: (
      <>
        <path fill="#25d366" d="m79 434 25.7-93.9a181.1 181.2 0 1170.3 68.7m-52.5-17.8 57-15a150.6 150.6 0 10-41.8-40.6m93-127c2 5 0 10-11 22.2-6 6-4 8 6.6 23s28 29 44 36.5 15 7 21.7-1c15-17 11-21 26-14.2l27 13c8 4 8.4 4 8.5 9s-1.7 18-7 23.6-25 24.8-60 12-59-23-99-77-1.6-86 3.6-88 7-1.5 17-1.3q4 0 7 5" />
      </>
    ),
  },
  LinkedIn: {
    viewBox: '0 0 512 512',
    square: true,
    shapes: (
      <>
        <g fill="#fff">
        <path d="m0 0H512V512H0" fill="#0077b5" />
        <circle cx="142" cy="138" r="37" />
        <path stroke="#fff" strokeWidth="66" d="M244 194v198M142 194v198" />
        <path d="M276 282c0-20 13-40 36-40 24 0 33 18 33 45v105h66V279c0-61-32-89-76-89-34 0-51 19-59 32" />
        </g>
      </>
    ),
  },
  GitHub: {
    viewBox: '0 0 512 512',
    square: true,
    shapes: (
      <>
        <path d="m0 0H512V512H0" fill="#181717" />
        <path fill="#fff" d="M335 499c14 0 12 17 12 17H165s-2-17 12-17c13 0 16-6 16-12l-1-44c-71 16-86-34-86-34-12-30-28-37-28-37-24-16 1-16 1-16 26 2 40 26 40 26 22 39 59 28 74 22 2-17 9-28 16-35-57-6-116-28-116-126 0-28 10-51 26-69-3-6-11-32 3-67 0 0 21-7 70 26 42-12 86-12 128 0 49-33 70-26 70-26 14 35 6 61 3 67 16 18 26 41 26 69 0 98-60 120-117 126 10 8 18 24 18 48l-1 70c0 6 3 12 16 12z" />
      </>
    ),
  },
  X: {
    viewBox: '0 0 512 512',
    square: true,
    shapes: (
      <>
        <path d="m0 0H512V512H0" fill="#000" />
        <path fill="#fff" d="M281.7 234.3 382.2 120h-23.8l-87.3 99.2-69.7-99.2H121l105.4 150L121 389.9h23.8L237 285.1l73.6 104.8H391ZM153.4 137.5H190l168.4 235.6h-36.6Z" />
      </>
    ),
  },
}

export default function BrandIcon({ name, size }) {
  const { viewBox, square, shapes } = MARKS[name]
  return (
    <svg className={square ? 'brand brand-square' : 'brand'} width={size} height={size} viewBox={viewBox} aria-hidden="true">
      {shapes}
    </svg>
  )
}
