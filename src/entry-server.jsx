import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import Phone from './phone/App'
import Web from './web/App'
import NotFound from './web/NotFound'

const html = (App) =>
  renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )

export const render = () => ({ web: html(Web), phone: html(Phone), notFound: html(NotFound) })
export { PORTRAIT, PORTRAIT_SIZES } from './shared/portrait'
export { srcSetOf } from './shared/Picture'
