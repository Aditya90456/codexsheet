# QR Upload RS256 Auth Failure Bugfix Design

## Overview

The Mentor Studio QR code upload fails with "Key for the RS256 algorithm must be one of type CryptoKey, KeyObject, or JSON Web Key. Received an instance of Uint8Array". The root cause is a **Supabase project configuration gap**: Clerk signs its session JWTs with RS256, but the Supabase project is configured only with an HS256 symmetric JWT secret. When `supabase-js` sends a Clerk RS256 JWT to Supabase Storage as the `accessToken`, the Storage API's `jose`-based verifier receives the raw HS256 secret bytes (a `Uint8Array`) and tries to use them as an RS256 public key — which `jose` correctly rejects. The fix is a Supabase Dashboard configuration change: register Clerk as a Third-Party Auth provider so Supabase fetches Clerk's JWKS and uses it for RS256 verification. No application code changes are required.

## Glossary

- **Bug_Condition (C)**: The condition that triggers the bug — a signed-in Clerk user submits an authenticated request (storage upload or authenticated RPC) to a Supabase project that has not registered Clerk's JWKS endpoint as a Third-Party Auth provider.
- **Property (P)**: The desired behavior — authenticated Supabase requests carrying a valid Clerk RS256 JWT succeed with HTTP 200, and the QR image is stored and its public URL returned.
- **Preservation**: Existing behaviors that must remain unchanged — client-side file validation, unauthenticated public reads, the `accessToken` callback wiring, and all other authenticated operations.
- **uploadMentorQr**: The function in `src/mentorMarket.ts` that uploads a QR image to the `mentor-qr-codes` Supabase Storage bucket. It is correct; the failure originates server-side.
- **accessToken callback**: The `async () => clerkTokenGetter?.() ?? null` function passed to `createClient` in `src/lib/supabase.ts`. It correctly supplies Clerk JWT strings to `supabase-js`.
- **Third-Party Auth**: The Supabase feature (Dashboard → Authentication → Third-Party Auth Providers) that registers an external OIDC/JWKS endpoint. When set, Supabase's `jose` verifier fetches the provider's public keys and verifies the RS256 JWT correctly instead of falling back to the HS256 secret bytes.
- **jose**: The JavaScript JWT library bundled inside Supabase's server-side services (Storage, PostgREST). It enforces that asymmetric algorithms (RS256, ES256) receive a `CryptoKey`, not a `Uint8Array`. The HS256 symmetric secret is stored as raw bytes, which `jose` cannot use for RS256 verification.
- **HS256 JWT secret**: The symmetric secret shown in Supabase Dashboard → Project Settings → API → JWT Settings. It is a raw UTF-8 string stored as bytes. It works for HS256-signed Supabase Auth tokens but is incompatible with RS256-signed Clerk tokens.
- **Clerk JWKS endpoint**: `https://clerk.{your-domain}.com/.well-known/jwks.json` (or the equivalent for the Clerk instance). It publishes RSA public keys as JWK objects, which `jose` can use for RS256 verification.

## Bug Details

### Bug Condition

The bug manifests when a signed-in user triggers any authenticated Supabase request (storage upload, authenticated RPC, or Realtime auth) on a Supabase project that is configured only with an HS256 JWT secret and has not registered Clerk under Third-Party Auth Providers. The Storage API receives the Clerk RS256 JWT, invokes `jose`'s `jwtVerify`, passes the HS256 secret bytes as the key, and `jose`'s `asymmetricTypeCheck` throws because a `Uint8Array` is not a valid key for RS256.

**Formal Specification:**
```
FUNCTION isBugCondition(context)
  INPUT: context = { supabaseProjectHasThirdPartyAuthForClerk: boolean,
                     requestCaresClerkJwt: boolean,
                     jwtAlgorithm: string }
  OUTPUT: boolean

  RETURN context.requestCaresClerkJwt = true
         AND context.jwtAlgorithm = "RS256"
         AND context.supabaseProjectHasThirdPartyAuthForClerk = false
END FUNCTION
```

### Examples

- **Bug case — QR upload**: Mentor uploads a 500 KB PNG QR image on Mentor Studio. `uploadMentorQr` calls `supabase.storage.from("mentor-qr-codes").upload(path, file)`. The Clerk JWT (RS256, `alg: "RS256"`) is attached as Bearer. Supabase Storage verifies it against the HS256 secret bytes → `jose` throws "Received an instance of Uint8Array" → 401 → `error.message` surfaces as "Could not upload your QR code: Key for the RS256 algorithm…".
- **Bug case — Realtime auth**: The app calls `supabase.realtime.setAuth(token)` with the Clerk JWT string. The Realtime service verifies it the same way → same failure → console log "Could not load unread message count. No suitable key or wrong key type".
- **Non-bug case — Public reads**: `loadCatalog()` calls `supabase.rpc("marketplace_catalog")` without an auth token. This uses the anon key only and does not trigger JWT verification → succeeds.
- **Non-bug case — supabasePublic**: Any write through `supabasePublic` (e.g. `student_feedback`) bypasses the Clerk JWT entirely → succeeds regardless of Third-Party Auth configuration.

## Expected Behavior

### Preservation Requirements

**Unchanged Behaviors:**
- Client-side file validation (type must be PNG/JPG/WebP, size ≤ 2 MB) must continue to reject invalid files before attempting an upload.
- The `accessToken: async () => clerkTokenGetter?.() ?? null` callback in `src/lib/supabase.ts` must remain unchanged — it correctly supplies Clerk JWT strings and must not be modified.
- `supabasePublic` (no `accessToken` callback) must continue to serve unauthenticated public reads and insert-only writes as before.
- All other authenticated Supabase operations (catalog reads, mentor account RPCs, order inserts) must continue to work after the Supabase project is reconfigured, because they already use the same Clerk JWT path.
- The `refreshRealtimeAuth` function must continue to call `supabase.realtime.setAuth(token)` with a fresh Clerk JWT as it does today.

**Scope:**
All inputs that do NOT involve an RS256 Clerk JWT being verified against an HS256-only Supabase project are unaffected. This includes:
- File rejection by client-side type/size checks (happens before the upload call).
- Operations through `supabasePublic` (no JWT path).
- Any future operations once the Supabase project is correctly configured (the same `accessToken` callback works without change).

## Hypothesized Root Cause

Based on the error message, the codebase, and the Supabase changelog on asymmetric keys, the cause is:

1. **Algorithm mismatch in Supabase project configuration**: The Supabase project was created before May 2025, which means it defaults to an HS256 symmetric JWT secret. Supabase's Third-Party Auth for Clerk was either never registered, or the registration was incomplete (missing JWKS URL). Without a valid JWKS registration, Supabase falls back to the HS256 raw secret bytes for all JWT verification — including Clerk's RS256 tokens.

2. **`jose` strict type enforcement**: `jose` v4+ enforces that RS256 verification uses a `CryptoKey` or JWK object. It refuses a raw `Uint8Array`, which is the form that an HS256 symmetric secret takes in memory. Supabase Storage, PostgREST, and Realtime all share this verification path.

3. **No code-level interception possible**: The mismatch is entirely on the Supabase server side. The app client correctly passes a JWT string; `supabase-js` correctly wraps it as a Bearer token. The failure is in the project's JWT verification configuration, not in `uploadMentorQr`, `supabase.ts`, or any other app file.

4. **Why only storage is prominently reported**: Storage operations return error objects that bubble up to the UI as the red error banner. PostgREST 401s also occur (causing the Realtime console messages) but are silently swallowed by the `if (error) return []` guards in functions like `loadCatalog` and `loadMentorAccount`.

## Correctness Properties

Property 1: Bug Condition — Clerk RS256 JWT Is Accepted by Supabase Storage

_For any_ authenticated storage upload where the bug condition holds (a Clerk RS256 JWT is sent to a Supabase project without a registered Clerk Third-Party Auth provider), the **fixed configuration** SHALL cause Supabase Storage to verify the JWT against Clerk's JWKS public key, return HTTP 200, and allow `uploadMentorQr` to return a non-null `url` with a null `error`.

**Validates: Requirements 2.1, 2.2, 2.3**

Property 2: Preservation — Existing Authenticated Operations Are Unaffected

_For any_ authenticated Supabase operation where the bug condition does NOT hold (operations that do not carry an RS256 Clerk JWT, or operations after the fix is applied), the fixed configuration SHALL produce the same result as the original configuration, preserving all public reads, `supabasePublic` writes, client-side file validation, and the `accessToken` callback behavior.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5**

## Fix Implementation

### Changes Required

This bug is fixed entirely in the **Supabase Dashboard**. No application source file needs to change.

**Location:** Supabase Dashboard → Authentication → Third-Party Auth Providers

**Step-by-step fix:**

1. **Register Clerk as a Third-Party Auth provider in Supabase**:
   - Open Supabase Dashboard → Authentication → Third-Party Auth Providers.
   - Click "Add provider" and choose "Clerk".
   - In the "JWKS URL" field, enter the Clerk JWKS endpoint: `https://<your-clerk-domain>/.well-known/jwks.json`. (The Clerk domain is visible in Clerk Dashboard → Domains, e.g. `clerk.codexsheet.com` or the Clerk-issued `.clerk.accounts.dev` domain for development.)
   - Save the configuration.

2. **Verify the JWT Settings page (optional but recommended)**:
   - Open Supabase Dashboard → Project Settings → API → JWT Settings.
   - Confirm that the project is not trying to use RS256 for its own Supabase Auth tokens without a corresponding key — this affects only Supabase's own auth flow, not Clerk's Third-Party Auth path.

3. **No code changes are needed**:
   - `src/lib/supabase.ts` — the `accessToken` callback is correct as-is.
   - `src/mentorMarket.ts` — `uploadMentorQr` is correct as-is.
   - The Supabase client initialization, storage calls, and Realtime auth calls are all correct.

**Verification after the fix:**
- Navigate to Mentor Studio, sign in with Clerk, and upload a QR image. The upload should succeed and return a public URL without error.
- The Realtime unread count should load without console errors.

## Testing Strategy

### Validation Approach

The testing strategy follows the bug-condition methodology: first confirm the bug is reproducible (exploratory checking), then verify the fix closes it (fix checking), then verify no existing behavior changed (preservation checking).

Because the root cause is a Supabase Dashboard configuration — not application code — automated tests cannot directly toggle the Third-Party Auth setting. Tests are therefore structured to: (a) mock or observe what the Supabase client sends, (b) verify how the app handles the error response, and (c) verify that the success path works end-to-end once the configuration is applied.

### Exploratory Bug Condition Checking

**Goal**: Surface counterexamples demonstrating the bug on the unfixed Supabase configuration. Confirm the root cause: a 401 from Supabase Storage carrying the RS256 Uint8Array message.

**Test Plan**: Write an integration test (or use browser DevTools network inspection) that calls `uploadMentorQr` with a valid test image while signed in through Clerk, against the unfixed Supabase project. Observe the network response.

**Test Cases**:
1. **Storage upload on unfixed project** (will fail on unfixed config): Call `uploadMentorQr` with a valid PNG; assert that the response error contains "RS256" or "Uint8Array" — confirming the config gap, not an app bug.
2. **RPC on unfixed project** (will fail on unfixed config): Call `loadMentorAccount()` while signed in; observe that it silently returns `null` due to the 401, confirming all authenticated paths are blocked.
3. **Public read on unfixed project** (will succeed even on unfixed config): Call `loadCatalog()`; assert it returns a non-null array — confirming unauthenticated reads are unaffected.

**Expected Counterexamples**:
- `uploadMentorQr` returns `{ url: null, error: "Key for the RS256 algorithm must be one of type CryptoKey..." }`.
- `loadMentorAccount` returns `null` silently.
- Possible causes confirmed: Supabase project has no Third-Party Auth entry for Clerk; HS256 secret bytes used for RS256 verification.

### Fix Checking

**Goal**: Verify that after applying the Supabase Third-Party Auth fix, all inputs where the bug condition held now produce the expected behavior.

**Pseudocode:**
```
FOR ALL input WHERE isBugCondition(input) DO
  result := uploadMentorQr_onFixedProject(input)
  ASSERT result.error = null
  ASSERT result.url STARTS_WITH "https://"
END FOR
```

### Preservation Checking

**Goal**: Verify that after applying the fix, all inputs where the bug condition does NOT hold continue to behave identically to before.

**Pseudocode:**
```
FOR ALL input WHERE NOT isBugCondition(input) DO
  ASSERT uploadMentorQr_original(input) = uploadMentorQr_fixed(input)
END FOR
```

**Testing Approach**: Property-based testing is well-suited to preservation checking here because:
- It can generate many file objects across the allowed type/size space to verify the validation guard never changes.
- It can confirm that the `supabasePublic` path is never touched by the fix.
- It provides strong guarantees that the `accessToken` callback behavior is unchanged across many sign-in states.

**Test Plan**: Observe on-unfixed code that client-side file validation and public reads work correctly; write property-based tests capturing those behaviors; re-run after fix is applied.

**Test Cases**:
1. **Client-side file validation preservation**: Generate random files with MIME types outside `{image/jpeg, image/png, image/webp}` and sizes above 2 MB; verify `uploadMentorQr` returns the client-side error message without ever calling `supabase.storage.upload`.
2. **Public catalog read preservation**: Call `loadCatalog()` before and after the fix; assert results are equivalent (non-empty arrays with the same structure).
3. **supabasePublic path preservation**: Call any `supabasePublic`-based write (e.g. student feedback insert); assert it succeeds regardless of Third-Party Auth configuration.
4. **accessToken callback preservation**: Assert `setClerkTokenGetter` and `refreshRealtimeAuth` APIs are unchanged and return the same JWT string they did before.

### Unit Tests

- Test `uploadMentorQr` with an oversized file (> 2 MB) and assert it returns `{ url: null, error: "The QR image must be 2 MB or smaller." }` without calling Supabase.
- Test `uploadMentorQr` with an unsupported MIME type (`image/gif`) and assert it returns `{ url: null, error: "Choose a PNG, JPG or WebP QR image." }`.
- Test `uploadMentorQr` when `supabase` is `null` (misconfigured project) and assert it returns `{ url: null, error: "Supabase is not configured." }`.
- Test `setClerkTokenGetter` sets the module-level getter and that `refreshRealtimeAuth` reads from it.

### Property-Based Tests

- **Property 1 (fix checking)**: For any valid PNG/JPG/WebP file within 2 MB, calling `uploadMentorQr` on the fixed Supabase project returns a non-null URL and null error. Use a mock `supabase.storage.upload` that resolves successfully, verifying the calling contract is correct on the app side.
- **Property 2 (preservation — validation)**: For any generated file object where `type NOT IN {image/jpeg, image/png, image/webp}` OR `size > 2 * 1024 * 1024`, `uploadMentorQr` returns a non-null error string without reaching `supabase.storage.upload`, regardless of project configuration.
- **Property 3 (preservation — callback)**: For any Clerk JWT string, `setClerkTokenGetter(() => Promise.resolve(jwt))` followed by calling the `accessToken` callback returns the same JWT string unchanged.

### Integration Tests

- **End-to-end upload flow**: Sign in through Clerk on the fixed project; upload a valid QR image via Mentor Studio; assert the returned URL is a valid HTTPS URL under the `mentor-qr-codes` bucket; assert the form can be submitted.
- **Realtime auth flow**: After fixing the project, sign in; assert no "No suitable key or wrong key type" console errors appear when the app subscribes to Realtime channels.
- **Other authenticated RPCs after fix**: Call `loadMentorAccount` and `loadMySales` while signed in after fixing; assert they return non-null data, confirming all authenticated paths benefited from the fix simultaneously.
