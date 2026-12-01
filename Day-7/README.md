# Day-7 – CI Pipeline for GardenCast

## Overview

This assignment implements a Continuous Integration (CI) pipeline for GardenCast, a weather-aware gardening recommendation API.

The pipeline automatically checks code quality and runs automated tests whenever changes are pushed or a pull request is opened.

The application being validated is maintained separately in `Day-3/`.

## Tech Stack

- GitHub Actions
- Node.js 22
- npm
- ESLint
- Node.js built-in test runner (`node:test`)

## Workflow Location

`.github/workflows/ci.yml`

The workflow is stored at the repository root because GitHub Actions discovers workflows from the root-level `.github/workflows/` directory.

## Pipeline Triggers

The workflow runs on:

- Push events.
- Pull request events.

## CI Pipeline Steps

1. Checks out the repository.
2. Sets up Node.js 22.
3. Installs dependencies using `npm ci`.
4. Runs ESLint using `npm run lint`.
5. Runs automated tests using `npm test`.

The workflow uses `Day-3/` as its working directory so it validates the existing GardenCast application without duplicating its source code.

## Failure Scenario

To verify failure detection, a temporary test with an intentionally incorrect assertion was introduced:

`assert.strictEqual(200, 500);`

The test runner detected the failure:

- Total tests: 3
- Passed: 2
- Failed: 1
- Assertion error: `200 !== 500`

The temporary test was removed after verification.

This demonstrates that a failing test produces a non-zero exit status, causing the CI test step to fail.

## Final Test Results

After removing the temporary failing test:

- ESLint: Passed
- Total tests: 2
- Passed: 2
- Failed: 0

The integration tests verify successful responses for valid weather data and HTTP 400 responses for invalid input.

## How CI Prevents Bad Changes

The pipeline provides automated feedback on every push and pull request.

If linting or testing fails, GitHub Actions marks the workflow check as failed.

To strictly prevent merging code with failed checks, the corresponding GitHub Actions check must also be configured as a required status check through repository branch protection rules or a ruleset.

## Design Decisions and Trade-offs

- **Built-in test runner:** Used Node.js `node:test` instead of adding a separate testing framework, keeping dependencies lightweight.
- **Single Node.js version:** Tested against Node.js 22 rather than using a multi-version matrix to keep the pipeline simple and fast.
- **Deterministic weather input:** GardenCast accepts weather data in the request rather than fetching a live forecast. This avoids external API credentials and makes tests predictable, but does not verify live forecast integration.
- **Rule-based recommendations:** The application uses straightforward recommendation rules rather than a complex agricultural prediction model.

## Evidence

Screenshots and terminal output demonstrating the intentionally failing test, successful linting, and passing tests are included as assignment evidence.

## Conclusion

The CI pipeline automates linting and testing for GardenCast, detects broken changes early, and provides a foundation for enforcing code quality through pull request checks.