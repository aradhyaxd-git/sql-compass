import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import CompassAgentMascot, { type AgentMascotState } from './CompassAgentMascot'

const STATES: AgentMascotState[] = ['idle', 'thinking', 'happy', 'confused']

describe('CompassAgentMascot', () => {
  it.each(STATES)('renders %s state with accessible label and crispEdges SVG', (state) => {
    render(<CompassAgentMascot state={state} />)
    const svg = screen.getByRole('img', { name: `Compass Agent (${state})` })
    expect(svg).toBeInTheDocument()
    expect(svg).toHaveAttribute('shape-rendering', 'crispEdges')
    expect(svg).toHaveAttribute('viewBox', '0 0 18 16')
  })

  it('defaults to idle state with proportional dimensions', () => {
    render(<CompassAgentMascot size={36} />)
    const svg = screen.getByRole('img', { name: 'Compass Agent (idle)' })
    expect(svg).toHaveAttribute('width', '36')
    expect(svg).toHaveAttribute('height', '32')
  })
})
