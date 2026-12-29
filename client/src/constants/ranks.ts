export interface RankDefinition {
  name: string
  minXP: number
  desc: string
}

/**
 * Shared client-side rank table matching backend/src/services/attemptService.ts.
 */
export const RANKS: RankDefinition[] = [
  { name: 'Explorer', minXP: 0, desc: 'Just landed. First queries. Getting oriented.' },
  { name: 'Navigator', minXP: 500, desc: 'Aggregations mastered. Joins in progress.' },
  { name: 'Query Architect', minXP: 1500, desc: 'Subqueries, CTEs, complex logic.' },
  { name: 'Data Commander', minXP: 3000, desc: 'Window functions. Optimization. Deep queries.' },
  { name: 'SQL Grandmaster', minXP: 6000, desc: 'The apex. Every SQL concept conquered.' },
]
