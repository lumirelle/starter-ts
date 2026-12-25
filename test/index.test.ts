import { describe, expect, it } from 'vitest'
import { one, two } from '../src'

describe('test', () => {
  it('should pass', () => {
    expect(one).toBe(1)
    expect(two).toBe(2)
  })
})
