import { lazyPart } from '../shared/lazyPart'

export const chatPart = lazyPart(() => import('./ChatDialog'))
export const projectPart = lazyPart(() => import('./ProjectPage'))
export const cloudPart = lazyPart(() => import('../photos/PhotoCloud'))
