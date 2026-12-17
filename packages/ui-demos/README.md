# UI demos: form libraries compared (CENT-83)

One registration form (name, `@uce.edu.ec` email, password) built four ways with the same
Zod schema (`src/schema.ts`), so only the form layer changes.

| Demo | File | What it shows |
|---|---|---|
| React Hook Form + Zod | `src/demos/RhfDemo.tsx` | The stack used in `apps/web` (styled there with Tailwind) |
| Formik + Zod | `src/demos/FormikDemo.tsx` | Formik with a hand-written Zod validator |
| Chakra UI | `src/demos/ChakraDemo.tsx` | Component library on top of React Hook Form |
| Material UI | `src/demos/MuiDemo.tsx` | Component library that needs a `Controller` |

## Run

```bash
cd packages/ui-demos
npm install
npm run dev          # http://localhost:3200
npm run typecheck
```

## Measure the bundle impact

```bash
npm run build
npm run sizes        # one row per library chunk (raw and gzip)
```

### Measured bundle sizes

| Chunk | Raw (KB) | Gzip (KB) |
|---|---:|---:|
| chakra.js | 374.4 | 120.2 |
| mui.js | 152.8 | 46.4 |
| react-hook-form.js | 48.6 | 17.4 |
| zod.js | 52.1 | 11.9 |
| formik.js | 32.0 | 10.7 |
| emotion.js | 23.2 | 9.9 |
| index.js | 3.7 | 1.7 |
| ChakraDemo.js | 1.0 | 0.6 |
| MuiDemo.js | 1.0 | 0.6 |
| FormikDemo.js | 1.0 | 0.6 |
| RhfDemo.js | 1.0 | 0.6 |
| zod.js | 1.0 | 0.5 |
| PlainField.js | 0.6 | 0.4 |
| schema.js | 0.4 | 0.3 |
| react.js | 0.1 | 0.1 |


## Comparison

| Criteria | React Hook Form + Zod | Formik + Zod | Chakra UI | Material UI |
|---|---|---|---|---|
| Kind | Form library | Form library | Component library | Component library |
| Bundle impact | Smallest | Medium | Large (Emotion + animation library) | Largest (Emotion + components) |
| Re-renders | Few: inputs are uncontrolled | One per keystroke: controlled state | Same as its form library | Same, plus controlled inputs |
| Zod integration | Official resolver, one line | No resolver: map issues to errors manually | Via React Hook Form | Via React Hook Form + `Controller` |
| Accessibility | You write the aria attributes (see `PlainField`) | Same | `FormControl` wires aria automatically | `TextField` wires label and helper text |
| Styling | Any (Tailwind in `apps/web`) | Any | Built-in theme | Built-in Material theme |
| Learning curve | Low | Low | Medium | Medium |

## Decision for Centralis

`apps/web` uses React Hook Form + Zod + Tailwind: it adds the least JavaScript, validation stays in
one shared Zod schema that also documents the institutional-email rule, and Tailwind matches the
Figma design tokens without fighting a built-in theme. Chakra UI and Material UI are good when a
team needs a ready-made design system quickly, at the cost of a heavier bundle and a look that must
be overridden to match our design.
