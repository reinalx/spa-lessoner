import { describe, expect, it } from 'vitest'
import { axisLabels, barOf, lineSegments, plotOf, scaleTop, spanOf, yOf } from './chartGeometry'

const finished = (value: number | null) => ({ value, inProgress: false })

describe('scaleTop', () => {
  it.each([
    [[], 4],
    [[3.5], 4],
    [[6.5], 8],
    [[8], 8],
    [[8.1], 12],
  ])('rounds the averages %j up to %i', (values, top) => {
    expect(scaleTop('average', values)).toBe(top)
  })

  it.each([
    [[], 8],
    [[14], 16],
    [[20], 30],
    [[54], 60],
  ])('rounds the bars %j up to %i', (values, top) => {
    expect(scaleTop('bars', values)).toBe(top)
  })
})

describe('chart geometry', () => {
  it('draws values between the baseline and the top of the plot', () => {
    expect(yOf(0, 8)).toBe(176)
    expect(yOf(8, 8)).toBe(28)
    expect(barOf(0, 8)).toEqual({ y: 174, height: 2 })
  })

  it('cuts the line at the periods without an average', () => {
    const points = [1, 2, null, 3, null, 4, 5].map(finished)

    expect(lineSegments(points)).toEqual([
      { indices: [0, 1], dashed: false },
      { indices: [5, 6], dashed: false },
    ])
  })

  it('dashes the stretch that reaches the period in progress', () => {
    const points = [finished(1), finished(2), finished(3), { value: 4, inProgress: true }]

    expect(lineSegments(points)).toEqual([
      { indices: [0, 1, 2], dashed: false },
      { indices: [2, 3], dashed: true },
    ])
  })

  it('stretches a block and the band over their periods', () => {
    const plot = plotOf(326, 12)
    const span = spanOf([false, true, true, true], Boolean)

    expect(span).toEqual({ first: 1, last: 3 })
    expect(spanOf([false], Boolean)).toBeNull()
    expect(plot.band({ first: 11, last: 11 }).x).toBeCloseTo(267.67, 1)
    expect(plot.block({ first: 4, last: 7 }).x1).toBeCloseTo(101.33, 1)
    expect(plot.block({ first: 4, last: 7 }).x2).toBeCloseTo(190.67, 1)
  })

  it('finds the period under a position, edges included', () => {
    const plot = plotOf(326, 4)

    expect([-5, 0, 72.9, 73, 291, 292, 400].map(plot.indexAt)).toEqual([0, 0, 0, 1, 3, 3, 3])
  })

  it('keeps the bars of a column apart and no wider than 12', () => {
    expect(plotOf(326, 9).bars(0).width).toBe(12)
    expect(plotOf(326, 12).bars(0).width).toBeCloseTo(8.17, 1)
  })

  it('labels every month and one week out of four plus the last one', () => {
    expect(axisLabels(9, 32, false)).toHaveLength(9)
    expect(axisLabels(12, 24.3, true).map(({ index }) => index)).toEqual([0, 4, 8, 11])
    expect(axisLabels(10, 29, true).map(({ index }) => index)).toEqual([0, 4, 9])
    expect(axisLabels(12, 24.3, true)[0]).toEqual({ index: 0, x: 2, anchor: 'start' })
    expect(axisLabels(12, 47.2, true)[0]).toEqual({ index: 0, x: 2, anchor: 'start' })
  })
})
