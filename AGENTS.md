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

## Mandatory discovery and approval before implementation

- For every new feature, story, bug fix or requested code change, first read the relevant issue, repository instructions and existing implementation. Keep this phase read-only.
- Ask the project owner targeted questions to clarify requirements, expected behavior, edge cases and preferences before writing or modifying code or tests. For straightforward changes, keep the questions and proposal proportionate.
- Present the proposed scope, acceptance criteria, implementation approach and relevant trade-offs. Do not silently decide material product or UX questions.
- Act as a proactive, constructive sparring partner: challenge assumptions, identify overlooked needs and edge cases, and propose useful ideas or simpler alternatives even when the owner has not requested them. Explain their value, cost and risks; distinguish essential changes from optional ideas and avoid scope creep.
- For user-facing changes, present the proposed user flow and visual mockups when useful, using the existing mobile-first design and FR/EN conventions. Offer meaningful alternatives when appropriate and incorporate owner feedback.
- Always request explicit approval of the proposed functional scope and UX/UI (where applicable) before implementation. Stop after the proposal and wait for approval; a request to implement an issue is not itself approval of an unseen proposal.
- After approval, follow the BDD/TDD and GitHub workflow below. If a material change to the approved scope or UX becomes necessary, return to the owner for approval before implementing it.
- Treat preview validation before merging as a separate approval gate. Neither upstream approval nor successful automated tests replace explicit approval to merge.
- Apply these rules in every conversation and with every coding agent working on SportLog.

## Mandatory 360-degree readiness review

Before requesting the final pre-implementation approval, review the agreed proposal from all of the following perspectives. Reconcile conflicting recommendations with the project owner rather than treating the review as a formality.

- Product Owner: user value, intended outcome, scope and non-goals, business rules, acceptance criteria, priorities and unresolved product decisions.
- UX/UI designer: user journey, mobile-first layouts and relevant mockups, interaction states (including empty, error and success states), accessibility, and FR/EN consistency.
- Senior software architect: architecture fit, dependencies, data model and migration, privacy, offline/PWA behavior, performance, security, technical risks and trade-offs.
- Developer: implementation feasibility, affected components, sequencing, maintainability, reuse, compatibility, complexity and practical implementation plan.
- QA/tester: testable Given/When/Then scenarios, happy paths, negative paths, edge cases, regression coverage, test strategy and manual preview checks.

Present a concise consolidated review to the owner, including the agreed scope and UX, planned implementation, proposed test scenarios, risks, open decisions and a readiness verdict (Ready for owner approval or Not ready). Keep review depth proportionate to the change, but never omit a perspective. Explicitly identify any assumptions or items that cannot be verified yet.

Resolve blocking questions and disagreements, and revise the proposal and review when needed. Do not start writing or modifying application code or tests until the owner explicitly approves the consolidated proposal and readiness review. Update the issue's acceptance criteria or agreed implementation notes after approval where appropriate. This is a Definition of Ready, distinct from the Definition of Done and the later preview/merge approval gate.

Use these roles as analytical perspectives; do not claim independent agents or human reviewers participated unless they actually did. Do not claim tests passed during this planning review: execution belongs to the implementation phase.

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
