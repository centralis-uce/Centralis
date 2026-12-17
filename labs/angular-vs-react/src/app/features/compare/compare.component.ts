import { Component } from '@angular/core';

interface Row {
  topic: string;
  angular: string;
  react: string;
}

const ROWS: Row[] = [
  { topic: 'Updating the screen', angular: 'Change detection over signals (zoneless)', react: 'Virtual DOM diffing after every state change' },
  { topic: 'Shared state', angular: 'Injectable services with signals', react: 'Hooks, Context and Zustand stores' },
  { topic: 'Server data', angular: 'HttpClient + RxJS Observables (no cache)', react: 'TanStack Query (cache, retries, deduplication)' },
  { topic: 'Forms', angular: 'Reactive forms with validator functions', react: 'React Hook Form + Zod schema' },
  { topic: 'Routing', angular: 'Built-in Router with functional guards', react: 'Not needed yet (Zustand view switch)' },
  { topic: 'Project setup', angular: 'Opinionated CLI (ng new, ng generate)', react: 'Vite + libraries chosen by the team' }
];

@Component({
  selector: 'app-compare',
  template: `
    <h1>Angular vs React in Centralis</h1>
    <table>
      <thead><tr><th>Topic</th><th>Angular (this lab)</th><th>React (apps/web)</th></tr></thead>
      <tbody>
        @for (row of rows; track row.topic) {
          <tr><td>{{ row.topic }}</td><td>{{ row.angular }}</td><td>{{ row.react }}</td></tr>
        }
      </tbody>
    </table>
  `,
  styles: [
    `
      table { border-collapse: collapse; width: 100%; font-size: 14px; }
      th, td { border: 1px solid #d9d4c7; padding: 8px; text-align: left; vertical-align: top; }
      th { background: #f4f1ea; }
    `
  ]
})
export class CompareComponent {
  protected readonly rows = ROWS;
}
