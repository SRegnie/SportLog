# SportLog — Agent Instructions

Apply these instructions to all work in this repository.

## Language

- Write code identifiers, comments, test descriptions, technical documentation, issues, acceptance criteria, branch names, commit messages and pull requests in English.
- Preserve French and English user-facing translations. Keep localized strings in the existing translation system rather than hardcoding them in business logic.
- Communicate with the project owner in French unless requested otherwise.

## Product and architecture

- Keep SportLog mobile-first, accessible, intuitive and usable offline.
- Preserve local-only data storage: no account, backend or external data transfer without explicit approval.
- Keep the static HTML/CSS/JavaScript architecture: no build step or new runtime dependencies.
- Keep business logic in `core.js` as pure functions, without DOM or direct localStorage access.
- Keep DOM wiring in `app.js`, presentation in `index.html` and `styles.css`, and offline behavior in `sw.js`.
- Preserve existing user data and compatibility when changing storage or PWA caching.

## Clean Code

- Prefer clear names, small cohesive functions, explicit responsibilities and straightforward control flow.
- Apply KISS, DRY, YAGNI and relevant SOLID principles pragmatically.
- Avoid speculative abstractions, unnecessary dependencies, overengineering and premature optimization.
- Follow existing conventions where consistent with these principles. Refactor incrementally and preserve behavior.
- Comment non-obvious intent and constraints rather than restating the code.

## BDD and TDD

1. Read the relevant issue, acceptance criteria and existing implementation before changing behavior.
2. Define testable Given/When/Then acceptance criteria and write failing behavior specifications first, using the existing Node test runner and `describe`/`it` style.
3. Follow Red → Green → Refactor: confirm the test fails for the intended reason, implement the smallest correct change, then improve the design.
4. Run `npm test` and verify regression coverage, including relevant edge cases.
5. Check mobile UX, accessibility, both languages, offline behavior and data compatibility as relevant.
6. Report any tests or checks that could not be performed; never claim unverified success.

## GitHub workflow

- GitHub is the source of truth for the product backlog and code.
- Write Epics, User Stories, acceptance criteria and Definition of Done in English. Link stories to their parent epic and preserve reciprocal references.
- Use dedicated branches and pull requests for feature and bug-fix implementation; reference the related issues in commits and PR descriptions.
- Keep changes focused. Avoid unrelated refactoring.
- Use the existing branch preview deployment for mobile validation before merging.
- Do not merge a pull request or make destructive changes without explicit approval.
- Summarize changes, verification results and remaining risks in each pull request.

## Definition of Done

- Acceptance criteria satisfied and relevant automated tests passing.
- Code is readable, maintainable and consistent with the architecture.
- Relevant mobile, accessibility, localization, offline and regression checks completed or explicitly reported as pending.
- Documentation and translations updated when needed.
- Issue and pull request traceability maintained.
