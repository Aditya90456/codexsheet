# Bugfix Requirements Document

## Introduction

When a mentor submits their application on the Mentor Studio page (`/mentor-studio`), uploading a UPI Payment QR code image fails with the error: "Could not upload your QR code: Key for the RS256 algorithm must be one of type CryptoKey, KeyObject, or JSON Web Key. Received an instance of Uint8Array". This error surfaces because the Clerk-issued JWT that the Supabase client uses as its `accessToken` cannot be verified by Supabase's RS256 JWT validator — either because the Supabase project is passing a raw key buffer (Uint8Array) to the jose library instead of an imported CryptoKey, or because the Supabase Third-Party Auth configuration does not correctly point to Clerk's JWKS endpoint. The failed JWT verification causes Supabase to reject the storage upload and all subsequent authenticated requests with 401 Unauthorized, breaking the entire Mentor Studio session.

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN a signed-in user uploads a QR code image on the Mentor Studio page THEN the system throws "Key for the RS256 algorithm must be one of type CryptoKey, KeyObject, or JSON Web Key. Received an instance of Uint8Array" and the upload fails

1.2 WHEN the QR upload fails with the RS256 key type error THEN the system displays a red banner reading "Could not upload your QR code: Key for the RS256 algorithm must be one of type CryptoKey, KeyObject, or JSON Web Key. Received an instance of Uint8Array" and the mentor application cannot be submitted

1.3 WHEN the RS256 JWT verification fails during any authenticated Supabase request THEN the system returns 401 Unauthorized for all subsequent Supabase REST and Realtime calls in that session

1.4 WHEN the JWT is rejected THEN the system logs "Could not load unread message count. No suitable key or wrong key type" repeatedly in the browser console

### Expected Behavior (Correct)

2.1 WHEN a signed-in user uploads a QR code image on the Mentor Studio page THEN the system SHALL successfully upload the file to the `mentor-qr-codes` Supabase Storage bucket and return a public URL

2.2 WHEN the Supabase client sends the Clerk JWT as the `accessToken` for a storage upload THEN the system SHALL verify the RS256 JWT using the Clerk JWKS public key in its correct CryptoKey or KeyObject format, not a raw Uint8Array

2.3 WHEN a valid Clerk JWT accompanies any authenticated Supabase request THEN the system SHALL accept the request and execute it with the authenticated role, returning HTTP 200

2.4 WHEN the QR upload succeeds THEN the system SHALL allow the mentor to complete their application submission and proceed to the confirmation state

### Unchanged Behavior (Regression Prevention)

3.1 WHEN a user signs in through Clerk and navigates any page THEN the system SHALL CONTINUE TO pass the Clerk session token to Supabase via the `accessToken` callback without modification

3.2 WHEN a signed-in user performs non-storage Supabase operations (reading catalog, posting orders, loading mentor account) THEN the system SHALL CONTINUE TO authorize those requests correctly using the Clerk JWT

3.3 WHEN a file is rejected because it exceeds 2 MB or is not PNG/JPG/WebP THEN the system SHALL CONTINUE TO show its existing client-side validation error without attempting the upload

3.4 WHEN the Supabase client is initialized with the anon key and the `accessToken` getter THEN the system SHALL CONTINUE TO fall back to the anon key for unauthenticated public reads that do not require a Clerk session

3.5 WHEN a user is not signed in THEN the system SHALL CONTINUE TO block the Mentor Studio application form and show the authentication gate
