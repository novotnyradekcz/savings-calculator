import { projectSavings } from './savings-projection';

describe('projectSavings', () => {
  it('adds contributions without interest and includes the initial and final years', () => {
    const result = projectSavings({ initialSavings: 0, monthlyContribution: 100, annualReturn: 0, years: 10 });
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.error);
    expect(result.projection.finalBalance).toBe(12000);
    expect(result.projection.points[0]).toEqual({ year: 0, balance: 0 });
    expect(result.projection.points.at(-1)).toEqual({ year: 10, balance: 12000 });
  });

  it('compounds monthly and adds contributions at the end of each month', () => {
    const result = projectSavings({ initialSavings: 0, monthlyContribution: 100, annualReturn: 12, years: 1 });
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.error);
    expect(result.projection.finalBalance).toBeCloseTo(1268.25, 2);
  });

  it('compounds starting savings and retains precision at very small rates', () => {
    const result = projectSavings({ initialSavings: 1000, monthlyContribution: 0, annualReturn: 1e-14, years: 10 });
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.error);
    expect(result.projection.finalBalance).toBeGreaterThan(1000);
  });

  it('limits chart points for long periods while retaining the final balance', () => {
    const result = projectSavings({ initialSavings: 10, monthlyContribution: 1, annualReturn: 0, years: 1000 });
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.error);
    expect(result.projection.points).toHaveLength(101);
    expect(result.projection.points.at(-1)).toEqual({ year: 1000, balance: 12010 });
  });

  it('rejects invalid input and results too large to represent', () => {
    expect(projectSavings({ initialSavings: 0, monthlyContribution: 1, annualReturn: 0, years: 1.5 }).ok).toBe(false);
    expect(projectSavings({ initialSavings: -1, monthlyContribution: 1, annualReturn: 0, years: 1 }).ok).toBe(false);
    expect(projectSavings({ initialSavings: 1, monthlyContribution: 1, annualReturn: 1e10, years: 100 }).ok).toBe(false);
  });
});
