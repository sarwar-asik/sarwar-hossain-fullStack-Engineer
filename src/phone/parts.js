import { lazyPart } from '../shared/lazyPart'

export const cloudPart = lazyPart(() => import('../photos/PhotoCloud'))
export const projectPart = lazyPart(() => import('./ProjectDetail'))
export const chatPart = lazyPart(() => import('./ChatSheet'))
export const matchPart = lazyPart(() => import('./MatchPage'))
