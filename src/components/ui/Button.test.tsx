import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { Button } from './Button'

describe('Button', () => {
  it('renders children and is disabled when loading', () => {
    render(<Button isLoading>Submit</Button>)
    expect(screen.getByText('Submit')).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeDisabled()
  })
})
