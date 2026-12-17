import { lazy, Suspense, useState } from 'react';

const demos = {
  rhf: { label: 'React Hook Form + Zod', Demo: lazy(() => import('./demos/RhfDemo').then((m) => ({ default: m.RhfDemo }))) },
  formik: { label: 'Formik + Zod', Demo: lazy(() => import('./demos/FormikDemo').then((m) => ({ default: m.FormikDemo }))) },
  chakra: { label: 'Chakra UI', Demo: lazy(() => import('./demos/ChakraDemo').then((m) => ({ default: m.ChakraDemo }))) },
  mui: { label: 'Material UI', Demo: lazy(() => import('./demos/MuiDemo').then((m) => ({ default: m.MuiDemo }))) }
};

type DemoKey = keyof typeof demos;

/** Same registration form, same Zod schema, four implementations. Each demo loads on demand. */
export function App() {
  const [active, setActive] = useState<DemoKey>('rhf');
  const { Demo } = demos[active];

  return (
    <main style={{ maxWidth: 480, margin: '2rem auto', fontFamily: 'system-ui', padding: '0 1rem' }}>
      <h1>Centralis form libraries</h1>
      <nav aria-label="Demos" style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {(Object.keys(demos) as DemoKey[]).map((key) => (
          <button key={key} type="button" aria-pressed={key === active} onClick={() => setActive(key)}>
            {demos[key].label}
          </button>
        ))}
      </nav>
      <Suspense fallback={<p>Loading demo...</p>}>
        <Demo key={active} />
      </Suspense>
    </main>
  );
}
