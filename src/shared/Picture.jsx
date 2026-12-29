import images from '../data/images.json'

const urlOf = (name, width, format) => `/img/${name}-${width}.${images[name].hash}.${format}`

export const srcSetOf = (name, format) =>
  images[name].widths.map((width) => `${urlOf(name, width, format)} ${width}w`).join(', ')

/** A picture from media/, as AVIF or WebP, at the width the screen needs. */
export default function Picture({ name, alt = '', sizes, eager = false, ...rest }) {
  const { width, height, widths } = images[name]
  return (
    <picture>
      <source type="image/avif" srcSet={srcSetOf(name, 'avif')} sizes={sizes} />
      <img
        {...rest}
        src={urlOf(name, widths[0], 'webp')}
        srcSet={srcSetOf(name, 'webp')}
        sizes={sizes}
        width={width}
        height={height}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding={eager ? 'sync' : 'async'}
        draggable={false}
      />
    </picture>
  )
}
