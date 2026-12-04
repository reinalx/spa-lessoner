import type { components } from '@/shared/api/schema'

export type Tag = components['schemas']['Tag']
export type TagOverview = components['schemas']['TagOverview']
export type TagColorKey = components['schemas']['TagColor']
export type TagNameConflict = components['schemas']['TagNameConflictProblem']['details']
