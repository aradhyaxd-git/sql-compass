import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import ResultsTable from './ResultsTable'

describe('ResultsTable', () => {
  it('renders idle state with shortcut hint', () => {
    render(<ResultsTable queryState={{ status: 'idle' }} />)
    expect(screen.getByText(/to run your query/i)).toBeInTheDocument()
  })

  it('renders execution error message and hint', () => {
    render(
      <ResultsTable
        queryState={{
          status: 'error',
          error: {
            message: 'column "salary" does not exist',
            hint: 'Perhaps you meant "employees.salary"',
          },
        }}
      />
    )
    expect(screen.getByText('column "salary" does not exist')).toBeInTheDocument()
    expect(screen.getByText('Perhaps you meant "employees.salary"')).toBeInTheDocument()
  })

  it('renders result summary, headers, and null chip', () => {
    render(
      <ResultsTable
        queryState={{
          status: 'success',
          data: {
            columns: ['department', 'avg_salary'],
            rows: [
              { department: 'Engineering', avg_salary: 145000 },
              { department: 'Interns', avg_salary: null },
            ],
            rowCount: 2,
            duration: 12,
          },
        }}
      />
    )
    expect(screen.getByText('2 rows')).toBeInTheDocument()
    expect(screen.getByText('12ms')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Sort by department/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Sort by avg_salary/i })).toBeInTheDocument()
    expect(screen.getByText('null')).toBeInTheDocument()
  })
})
