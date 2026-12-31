import { Component, Input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { GrowthChart } from './growth-chart/growth-chart';
import { GrowthPoint } from './savings/savings-projection';

@Component({ selector: 'app-growth-chart', template: '' })
class GrowthChartStub {
  @Input() points: GrowthPoint[] = [];
}

describe('savings calculator', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [App] })
      .overrideComponent(App, { remove: { imports: [GrowthChart] }, add: { imports: [GrowthChartStub] } })
      .compileComponents();
  });

  it('updates the displayed projection when inputs change', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const setInput = (id: string, value: string) => {
      const input = element.querySelector<HTMLInputElement>(`#${id}`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    setInput('initialSavings', '0');
    setInput('monthlyContribution', '100');
    setInput('annualReturn', '0');
    setInput('years', '10');
    fixture.detectChanges();
    expect(element.querySelector('.result-summary strong')?.textContent).toContain('12,000.00');
    expect(element.querySelectorAll('tbody tr')).toHaveLength(11);
  });

  it('hides the old projection and explains invalid inputs', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const years = element.querySelector<HTMLInputElement>('#years')!;
    years.value = '1.5';
    years.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(element.querySelector('.result-summary')).toBeNull();
    expect(element.querySelector('#years-error')?.textContent).toContain('whole number');
    expect(element.querySelector('.empty-state')?.textContent).toContain('valid values');
  });

  it('reports projections that overflow', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const rate = element.querySelector<HTMLInputElement>('#annualReturn')!;
    rate.value = '1000000';
    rate.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(element.querySelector('.empty-state')?.textContent).toContain('too large');
  });
});
