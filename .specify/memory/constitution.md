# Sheriff Constitution
<!--
Sync Impact Report
- Version change: template placeholder → 1.0.0
- Modified principles: None (initial constitution)
- Added sections: Additional Constraints, Development Workflow
- Removed sections: None
- Templates requiring updates: .specify/templates/plan-template.md ✅ updated, .specify/templates/spec-template.md ✅ updated, .specify/templates/tasks-template.md ✅ updated
- Follow-up TODOs: None
-->

## Core Principles

### I. Test-First Delivery
All new behavior MUST be captured by executable tests or other repeatable verification before implementation begins. A change is not complete until the relevant tests or checks pass and the outcome is demonstrated through the normal workflow. This makes regressions visible and prevents speculative implementation.

### II. Explicit Contracts
Every user-visible feature or interface MUST define its inputs, outputs, errors, and constraints before implementation. When requirements are ambiguous, the team MUST capture a clarification rather than guessing. This keeps behavior predictable and reduces costly rework.

### III. Incrementable Delivery
Work MUST be broken into small, independently reviewable slices that deliver value before broader scope is added. Each slice MUST be testable on its own and MUST not depend on hidden follow-up work to be useful. This shortens feedback loops and lowers delivery risk.

### IV. Secure and Respectful Handling of Data
Secrets, credentials, and sensitive data MUST never be committed, logged, or exposed in diagnostics. Changes that affect data access or storage MUST document the intended boundary and the required approvals. This protects users and limits accidental exposure.

### V. Simplicity Over Cleverness
The default solution MUST be the smallest one that satisfies the current requirement. Unnecessary abstraction, duplicate logic, or hidden side effects MUST be avoided unless the team records a clear justification. This keeps the system easier to understand, change, and maintain.

## Additional Constraints
- New dependencies MUST be justified by a concrete need and documented in the relevant plan or spec.
- User-facing changes MUST include the supporting documentation or examples needed for successful adoption.
- Changes that alter behavior MUST preserve backward compatibility unless the plan explicitly documents a breaking change and its migration path.

## Development Workflow
- Features MUST start from a spec and implementation plan before code is written.
- Implementation tasks MUST follow the order of the plan, and any deviation MUST be recorded in the implementation notes.
- Reviews MUST verify compliance with this constitution, including tests, documentation, and change scope.
- Completion requires evidence of verification, such as passing tests, successful checks, or a clearly documented manual validation.

## Governance
This constitution supersedes ad-hoc process decisions for the Sheriff project. Amendments require a documented rationale, an impact review, and a version bump. The project MUST treat this document as the source of truth for planning, implementation, and review.

Versioning follows semantic versioning: MAJOR for backward-incompatible governance or principle changes, MINOR for new principles or sections, and PATCH for clarifications or non-semantic wording fixes. Any pull request or design decision that conflicts with this constitution MUST be flagged during review and remediated or explicitly accepted as an exception.

**Version**: 1.0.0 | **Ratified**: 2026-06-30 | **Last Amended**: 2026-06-30
