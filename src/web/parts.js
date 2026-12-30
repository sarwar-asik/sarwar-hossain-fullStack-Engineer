import { lazyPart } from '../shared/lazyPart'

export const chatPart = lazyPart(() => import('./ChatPanel'))
export const projectPart = lazyPart(() => import('./ProjectPage'))
export const cloudPart = lazyPart(() => import('../photos/PhotoCloud'))
export const matchPart = lazyPart(() => import('./MatchPage'))
