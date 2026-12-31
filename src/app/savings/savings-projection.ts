export interface SavingsInputs {
  initialSavings: number;
  monthlyContribution: number;
  annualReturn: number;
  years: number;
}

export interface GrowthPoint {
  year: number;
  balance: number;
}

export interface SavingsProjection {
  finalBalance: number;
  points: GrowthPoint[];
}

export type ProjectionResult =
  | { ok: true; projection: SavingsProjection }
  | { ok: false; error: string };

export const MAX_YEARS = Math.floor(Number.MAX_SAFE_INTEGER / 12);
const MAX_CHART_INTERVALS = 100;

export function projectSavings(inputs: SavingsInputs): ProjectionResult {
  const { initialSavings, monthlyContribution, annualReturn, years } = inputs;
  if (
    ![initialSavings, monthlyContribution, annualReturn, years].every(Number.isFinite) ||
    initialSavings < 0 ||
    monthlyContribution < 0 ||
    annualReturn < 0 ||
    !Number.isInteger(years) ||
    years < 1 ||
    years > MAX_YEARS
  ) {
    return { ok: false, error: 'Enter valid, non-negative amounts and a positive whole number of years.' };
  }

  const monthlyRate = annualReturn / 100 / 12;
  const balanceAtYear = (year: number): number => {
    const months = year * 12;
    if (monthlyRate === 0) {
      return initialSavings + monthlyContribution * months;
    }

    const growth = Math.expm1(months * Math.log1p(monthlyRate));
    const startingBalance = initialSavings === 0 ? 0 : initialSavings * (1 + growth);
    const contributions = monthlyContribution === 0 ? 0 : monthlyContribution * (growth / monthlyRate);
    return startingBalance + contributions;
  };

  const finalBalance = balanceAtYear(years);
  if (!Number.isFinite(finalBalance)) {
    return { ok: false, error: 'The result is too large to calculate. Try smaller values.' };
  }

  const intervals = Math.min(years, MAX_CHART_INTERVALS);
  const points = Array.from({ length: intervals + 1 }, (_, index) => {
    const year = index === intervals ? years : Math.floor(years * (index / intervals));
    return { year, balance: index === intervals ? finalBalance : balanceAtYear(year) };
  });

  return { ok: true, projection: { finalBalance, points } };
}
