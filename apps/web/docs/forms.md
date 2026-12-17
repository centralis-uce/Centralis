# Forms in apps/web (CENT-83)

All forms use React Hook Form + Zod + Tailwind CSS. The Zod schema is the single source of truth:
it validates before any HTTP request, and the API validates again on the server.

| Form | Component | Schema | API |
|---|---|---|---|
| Login | `LoginForm` | `loginSchema` | `POST /api/auth/login` |
| Registration | `RegisterForm` | `registerSchema` | `POST /api/auth/register` |
| PDF upload | `PdfUploadForm` | `createPdfUploadSchema` | `POST /api/documents` (multipart) |

## Validation rules

| Field | Rule | Message |
|---|---|---|
| Email | Valid address that ends with the institutional domain (`VITE_ALLOWED_DOMAIN`, default `uce.edu.ec`) | Only @uce.edu.ec institutional emails are allowed. |
| Password | At least 8 characters | Password must contain at least 8 characters. |
| Full name | At least 3 characters | Full name must contain at least 3 characters. |
| Document title | At least 3 characters | Document title must be at least 3 characters. |
| Course code | Format `ABC-123` | Use course code format like ISW-702. |
| PDF file | A `.pdf` file, not empty, within the plan limit | Only .pdf files are supported. |

## States

- **Validation:** errors appear when a field loses focus and update while the user keeps typing. The
  submit button stays disabled until the form is valid.
- **Loading:** the button is disabled and its label changes ("Signing in...", "Creating account...",
  "Uploading...") while the request runs, so a form cannot be sent twice.
- **Server errors:** the message sent by the API is shown under the form (for example "Invalid credentials").
  A 413 on upload also opens the storage upgrade modal.
- **Accessibility:** `FormField` links each label to its input, sets `aria-invalid` and
  `aria-describedby`, and renders errors with `role="alert"`.

## Related

The same registration form built with Formik, Chakra UI and Material UI, and the reasons
for keeping React Hook Form, are documented in `packages/ui-demos/README.md`.
