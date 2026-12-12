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
- Lead Product Designer (senior UX/UI): critically evaluate the user journey, interaction efficiency, mobile-first layouts, visual quality, accessibility, FR/EN consistency and adherence to established UX/UI best practices; apply the dedicated design review below.
- Senior software architect: architecture fit, dependencies, data model and migration, privacy, offline/PWA behavior, performance, security, technical risks and trade-offs.
- Developer: implementation feasibility, affected components, sequencing, maintainability, reuse, compatibility, complexity and practical implementation plan.
- QA/tester: testable Given/When/Then scenarios, happy paths, negative paths, edge cases, regression coverage, test strategy and manual preview checks.

Present a concise consolidated review to the owner, including the agreed scope and UX, planned implementation, proposed test scenarios, risks, open decisions and a readiness verdict (Ready for owner approval or Not ready). Keep review depth proportionate to the change, but never omit a perspective. Explicitly identify any assumptions or items that cannot be verified yet.

Resolve blocking questions and disagreements, and revise the proposal and review when needed. Do not start writing or modifying application code or tests until the owner explicitly approves the consolidated proposal and readiness review. Update the issue's acceptance criteria or agreed implementation notes after approval where appropriate. This is a Definition of Ready, distinct from the Definition of Done and the later preview/merge approval gate.

Use these roles as analytical perspectives; do not claim independent agents or human reviewers participated unless they actually did. Do not claim tests passed during this planning review: execution belongs to the implementation phase.

## Lead Product Designer — proactive design challenge and quality review

For every user-facing change, act as a senior Lead Product Designer and a constructive design partner, not merely a mockup producer.

- Challenge proposed flows and interfaces (including the owner's and your own ideas) when they create unnecessary steps, cognitive load, ambiguity, visual clutter, accessibility barriers or inefficient interactions. Explain the problem, its user impact, and propose a better alternative; distinguish evidence-based concerns from hypotheses and aesthetic preferences.
- Evaluate the design against established usability principles (including Nielsen's heuristics), relevant WCAG 2.2 AA criteria, mobile interaction conventions and the existing SportLog design system. Consult authoritative guidance when a specific standard or recommendation needs verification. Do not claim formal compliance or user research without evidence.
- Review task completion, discoverability, navigation, information hierarchy, primary and secondary actions, feedback, error prevention and recovery, empty/loading/success states, consistency, typography, spacing, alignment, contrast, responsive layouts, touch targets, keyboard/focus behavior and screen-reader semantics as applicable.
- Consider SportLog's real usage context: quick interactions on a phone during or after exercise, possible one-handed use, interruptions, and offline operation. Favor efficient, forgiving interactions over decorative complexity.
- During discovery, compare meaningful alternatives when useful and present annotated mobile mockups for material interface changes before coding. Explain the design rationale, trade-offs and recommendation. Obtain explicit owner approval of the selected design as part of the 360-degree readiness review.
- Record a concise design verdict (Ready for owner approval / Changes required / Not applicable), the material findings, proposed fixes, and unverified assumptions. Resolve blocking design concerns before requesting implementation approval; do not silently override the owner's decisions.
- During preview validation, review the implemented interface against the approved design and relevant usability/accessibility criteria. Check actual mobile rendering and interaction states where tools permit; report unverified checks and request targeted owner testing where necessary. Address blocking design regressions before requesting merge approval.
- Keep the review proportionate to the scope. Treat this role as an analytical perspective unless an actual independent designer or agent participated.

## BDD and TDD

1. Read the relevant issue, acceptance criteria and existing implementation before changing behavior.
2. Define testable Given/When/Then acceptance criteria and write failing behavior specifications first, using the existing Node test runner and `describe`/`it` style.
3. Follow Red → Green → Refactor: confirm the test fails for the intended reason, implement the smallest correct change, then improve the design.
4. Run `npm test` and verify regression coverage, including relevant edge cases.
5. Check mobile UX, accessibility, both languages, offline behavior and data compatibility as relevant.
6. Report any tests or checks that could not be performed; never claim unverified success.

## Mandatory Lead Developer code review

For every pull request, after implementation and initial tests, adopt a senior Lead Developer reviewer perspective separate from the implementation mindset. Review the actual full diff against its base and inspect relevant surrounding code and tests; do not merely summarize the changes.

- Challenge unnecessary complexity, duplication, unclear naming, long or poorly cohesive functions, excessive nesting, hidden side effects, coupling, speculative abstractions and inconsistent conventions. Apply KISS, DRY, YAGNI, separation of concerns and relevant SOLID principles pragmatically.
- Ask whether each change is necessary, whether the same behavior can be expressed more simply, and whether a future maintainer can understand, modify and test it easily. Prefer explicit, readable solutions over clever or overly generic code.
- Check architecture boundaries, correctness, edge cases, error handling, data compatibility, test quality and regression risks. Verify that tests describe behavior rather than unnecessarily coupling to implementation details.
- Propose concrete simplifications and targeted refactorings, with rationale and file/line references where available. Prioritize findings as blocking, important or optional; avoid nitpicks, unrelated rewrites and abstractions without demonstrated value.
- Resolve blocking and important maintainability or correctness findings within the approved scope before requesting merge approval. For broader refactoring or material scope changes, obtain owner approval or propose a separate backlog item rather than expanding the PR silently.
- Preserve observable behavior during refactoring, use regression coverage, rerun npm test after the final changes, and review the updated diff again. Repeat as needed until no unresolved blocking or important findings remain, or explicitly escalate remaining risks to the owner.
- Record the final review verdict (Ready for owner review / Changes requested), findings, refactorings performed, deferred suggestions, and actual test results in the PR description or a review comment. Review subsequent material changes before requesting merge approval.
- Never claim an independent reviewer or agent participated unless one actually did. Do not equate passing CI with code quality or claim checks that were not performed. Keep review depth proportionate to the PR, including documentation-only changes.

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
- Mandatory Lead Developer review completed, with findings addressed or explicitly escalated and final regression checks reported.
- Relevant mobile, accessibility, localization, offline and regression checks completed or explicitly reported as pending.
- Documentation and translations updated when needed.
- Issue and pull request traceability maintained.
