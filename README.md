# Nest savings calculator

A simple Angular savings calculator. Enter your current savings, monthly contribution, expected annual return and saving period to see an estimated balance and growth chart. Everything is calculated locally in your browser.

## Getting started

Use a Node.js version supported by Angular 22 (see the [Angular compatibility table](https://angular.dev/reference/versions)) and npm:

```bash
npm install
npm start
```

Wait for the local server address to appear, then open http://127.0.0.1:4200/. Keep the terminal running while using the app; press Ctrl+C to stop the server. If the server exits or fails to start, check the terminal output for an error.

Run `npm test -- --watch=false` for the unit tests and `npm run build` for a production build.

## Calculation

The annual rate is divided by 12 and compounded monthly. Contributions are added at the end of each month, with no intermediate rounding. The chart and its accessible data table show annual balances; for periods longer than 100 years they show up to 100 intervals including the start and end. The estimate assumes a constant rate and contributions and excludes taxes, fees and inflation.

The calculation is isolated in `src/app/savings/savings-projection.ts`; the form and chart are separate Angular components.
