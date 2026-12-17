# State management in apps/web (CENT-82)

Two tools, two kinds of state:

| Kind of state | Tool | Examples |
|---|---|---|
| Client state (what the user is doing) | Zustand | session (`useAuthStore`), navigation and tabs (`useUiStore`), search and course filters (`useFilterStore`) |
| Server state (data that lives in the API) | TanStack Query | documents (`useDocuments`), storage quota (`useQuota`), upload (`useUploadDocument`), login and register (`useAuthMutations`) |

## Cache and resilience

Configured in `src/services/queryClient.ts`:

- `staleTime` 1 minute: cached data is reused without a new request.
- `gcTime` 30 minutes: unused data stays in memory, so the screen keeps showing the last good data when the API is down.
- Retries: client errors (4xx) are never retried. Server errors (5xx) and network failures are retried twice with exponential backoff (1 s, 2 s).
- A 401 response signs the user out. Logging out clears the whole cache, so the next user never sees the previous user's data.
- `QueryErrorNotice` replaces a broken screen with "Showing the last saved data" and a Retry button.

## How to demonstrate the outage tolerance

1. Sign in and open the Library and the Upload tab.
2. Stop the API.
3. Switch tabs and come back after one minute: the documents and the quota are still visible with the notice.
4. Start the API again and press Retry: the notice disappears.

## Known limits

- The token lives in memory, so reloading the page signs the user out.
- The API does not return course, career or page count yet; those fields are empty for uploaded documents.
- Faculty documents are still static data.
