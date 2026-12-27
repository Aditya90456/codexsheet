# Implementation Plan

## Task Dependency Graph

```json
{
  "waves": [
    { "wave": 1, "tasks": ["1", "2"] },
    { "wave": 2, "tasks": ["3"] },
    { "wave": 3, "tasks": ["4", "5"] },
    { "wave": 4, "tasks": ["6"] }
  ]
}
```

- [ ] 1. Write bug condition exploration test
  - **Property 1: Bug Condition** - Clerk RS256 JWT Rejected by Supabase Storage
  - **CRITICAL**: This test MUST FAIL on unfixed code — failure confirms the bug exists
  - **DO NOT attempt to fix the test or the code when it fails**
  - **NOTE**: This test encodes the expected behavior — it will validate the fix when it passes after the Supabase Dashboard configuration is applied
  - **GOAL**: Surface counterexamples demonstrating that `uploadMentorQr` returns the RS256 key-type error on an unfixed Supabase project
  - **Scoped PBT Approach**: Scope the property to the concrete failing case — a valid PNG/JPG/WebP file within 2 MB uploaded by a signed-in user against an HS256-only Supabase project
  - Bug Condition from design: `requestCaresClerkJwt = true AND jwtAlgorithm = "RS256" AND supabaseProjectHasThirdPartyAuthForClerk = false`
  - Mock `supabase.storage.from("mentor-qr-codes").upload` to reject with `{ message: "Key for the RS256 algorithm must be one of type CryptoKey, KeyObject, or JSON Web Key. Received an instance of Uint8Array" }` — this reproduces the server-side 401 response
  - Call `uploadMentorQr(userId, validPngFile)` and assert `result.error` contains "RS256" or "Uint8Array"
  - Assert `result.url` is `null`
  - Run test on UNFIXED code (the mock simulates the unfixed project response)
  - **EXPECTED OUTCOME**: Test FAILS if the app somehow swallows the error; PASSES if `uploadMentorQr` correctly propagates `error.message` — confirming the error surfaces to the UI
  - Document counterexamples found: `uploadMentorQr(userId, validFile)` → `{ url: null, error: "Key for the RS256 algorithm must be one of type CryptoKey..." }`
  - Mark task complete when test is written, run, and behavior is documented
  - _Requirements: 1.1, 1.2_

- [ ] 2. Write preservation property tests (BEFORE implementing fix)
  - **Property 2: Preservation** - Client-Side Validation Guards Are Unaffected by Project Configuration
  - **IMPORTANT**: Follow observation-first methodology — observe behavior on unfixed code for non-bug-condition inputs, then write tests that assert those observations hold after the fix
  - Observe: `uploadMentorQr(userId, gifFile)` returns `{ url: null, error: "Choose a PNG, JPG or WebP QR image." }` — no Supabase call made
  - Observe: `uploadMentorQr(userId, oversizedPng)` returns `{ url: null, error: "The QR image must be 2 MB or smaller." }` — no Supabase call made
  - Observe: `uploadMentorQr(userId, validFile)` when `supabase` is `null` returns `{ url: null, error: "Supabase is not configured." }` — no Supabase call made
  - **Property 2a — type validation**: For any file where `type NOT IN {image/jpeg, image/png, image/webp}`, `uploadMentorQr` returns a non-null error and never calls `supabase.storage.upload`, regardless of project configuration
  - **Property 2b — size validation**: For any file where `size > 2 * 1024 * 1024`, `uploadMentorQr` returns a non-null error and never calls `supabase.storage.upload`, regardless of project configuration
  - **Property 2c — null supabase guard**: When `supabase` is `null`, `uploadMentorQr` returns `{ url: null, error: "Supabase is not configured." }` for any file input
  - Write property-based tests generating random file objects across the disallowed type/size space; assert `supabase.storage.upload` spy is never called
  - Verify all tests PASS on unfixed code (these paths never reach the Supabase JWT path)
  - _Requirements: 3.3, 3.4_

- [ ] 3. Apply the Supabase Dashboard fix and add diagnostic improvements

  - [ ] 3.1 Register Clerk as a Third-Party Auth provider in the Supabase Dashboard
    - Open Supabase Dashboard → Authentication → Third-Party Auth Providers
    - Click "Add provider" and select "Clerk"
    - In the "JWKS URL" field enter `https://<your-clerk-domain>/.well-known/jwks.json` (find the Clerk domain in Clerk Dashboard → Domains; for development it is the `.clerk.accounts.dev` subdomain)
    - Save the configuration
    - Optionally verify Supabase Dashboard → Project Settings → API → JWT Settings shows no conflicting RS256 key
    - _Bug_Condition: `isBugCondition(context)` where `context.supabaseProjectHasThirdPartyAuthForClerk = false` AND `context.requestCaresClerkJwt = true` AND `context.jwtAlgorithm = "RS256"`_
    - _Expected_Behavior: Supabase Storage verifies the Clerk RS256 JWT against Clerk's JWKS public key; `uploadMentorQr` returns `{ url: <https URL>, error: null }`_
    - _Preservation: `accessToken` callback, `supabasePublic`, client-side file validation, and all other authenticated operations remain unchanged_
    - _Requirements: 2.1, 2.2, 2.3, 2.4_

  - [ ] 3.2 Improve error message surfacing for the RS256 / 401 case in `uploadMentorQr`
    - Open `src/mentorMarket.ts` and locate the `uploadMentorQr` function
    - After `if (error) return { url: null, error: error.message };`, add a check: if `error.message` includes "RS256" or "Uint8Array" or the HTTP status is 401, return a human-readable message such as "Upload failed: authentication configuration error. Contact the site administrator." alongside the original technical message in the console
    - This makes the error actionable for end users while preserving the full technical detail in `console.error` for debugging
    - Confirm the existing validation guards (`extension`, `file.size`, `!supabase`) are not changed
    - _Requirements: 1.2, 2.1_

  - [ ] 3.3 Verify bug condition exploration test now passes
    - **Property 1: Expected Behavior** - Clerk RS256 JWT Accepted After Supabase Third-Party Auth Registration
    - **IMPORTANT**: Re-run the SAME test from task 1 — do NOT write a new test
    - Update the mock in task 1's test to resolve successfully (simulating the fixed project): `supabase.storage.upload` returns `{ data: { path }, error: null }`
    - Assert `result.url` starts with "https://"
    - Assert `result.error` is `null`
    - Run bug condition exploration test from step 1
    - **EXPECTED OUTCOME**: Test PASSES — confirms the app correctly handles the success path after the Supabase configuration is applied
    - _Requirements: 2.1, 2.2, 2.3, 2.4_

  - [ ] 3.4 Verify preservation tests still pass
    - **Property 2: Preservation** - Client-Side Validation Guards Unchanged After Fix
    - **IMPORTANT**: Re-run the SAME tests from task 2 — do NOT write new tests
    - Run preservation property tests from step 2 against the updated `src/mentorMarket.ts`
    - **EXPECTED OUTCOME**: Tests PASS — confirms no regressions in file type/size guards or null-supabase guard
    - Confirm all tests still pass after the error message improvement in 3.2

- [ ] 4. Write unit tests for `uploadMentorQr` validation guards
  - Test `uploadMentorQr` with an unsupported MIME type (`image/gif`) — assert returns `{ url: null, error: "Choose a PNG, JPG or WebP QR image." }` without calling `supabase.storage.upload`
  - Test `uploadMentorQr` with an oversized PNG (2 MB + 1 byte) — assert returns `{ url: null, error: "The QR image must be 2 MB or smaller." }` without calling `supabase.storage.upload`
  - Test `uploadMentorQr` exactly at the 2 MB boundary (2 × 1024 × 1024 bytes) — assert the upload is attempted (not rejected by the size guard)
  - Test `uploadMentorQr` when `supabase` is `null` — assert returns `{ url: null, error: "Supabase is not configured." }`
  - Test `uploadMentorQr` with a valid PNG within 2 MB when `supabase.storage.upload` succeeds — assert returns a non-null `url` and null `error`
  - Test `setClerkTokenGetter` sets the module-level getter and that calling the `accessToken` path with a mock getter returns the expected JWT string
  - Test `refreshRealtimeAuth` calls `supabase.realtime.setAuth` with a fresh token from the getter
  - _Requirements: 1.1, 1.2, 2.1, 3.3_

- [ ] 5. Create integration test checklist for end-to-end fix verification
  - Create a markdown checklist file at `src/mentorMarket.integration-checklist.md` covering:
    - Sign in through Clerk on the fixed Supabase project
    - Navigate to Mentor Studio (`/mentor-studio`)
    - Upload a valid PNG QR image under 2 MB — verify no error banner appears and a public URL is returned
    - Verify the returned URL is a valid `https://` URL under the `mentor-qr-codes` bucket
    - Verify the mentor application can be submitted through to the confirmation state
    - Verify no "No suitable key or wrong key type" or "RS256" errors appear in the browser console
    - Verify `loadMentorAccount()` returns non-null data while signed in (authenticated RPC path)
    - Verify `loadCatalog()` returns a non-empty array while signed in (unauthenticated public read path — unchanged)
    - Verify uploading a file larger than 2 MB still shows the client-side size error (not a Supabase error)
    - Verify uploading a GIF still shows the client-side type error (not a Supabase error)
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 3.1, 3.2, 3.3, 3.4, 3.5_

- [ ] 6. Checkpoint — Ensure all tests pass
  - Run the full test suite and confirm all unit tests and property-based tests pass
  - Confirm the integration test checklist has been manually walked through on the fixed Supabase project
  - Confirm no regressions in existing authenticated operations (`loadMentorAccount`, `loadMySales`, `loadCatalog`)
  - Ensure all tests pass; ask the user if questions arise
