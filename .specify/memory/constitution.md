<!--
Sync Impact Report:
Version change: Template → 1.0.0
Added sections:
  - Core Principles: I. Desktop-First Design, II. Performance & Responsiveness, III. Test-Driven Development, IV. Cross-Platform Compatibility, V. User Experience & Accessibility
  - Security Requirements
  - Development Workflow
  - Governance
Templates requiring updates:
  ✅ .specify/templates/plan-template.md - Constitution Check section updated, version reference updated
  ✅ .specify/templates/spec-template.md - No updates needed, aligns with principles
  ✅ .specify/templates/tasks-template.md - No updates needed, aligns with TDD principle
  ✅ .claude/commands/constitution.md - No updates needed, generic guidance
Follow-up TODOs: None
-->

# Windows Dashboard Constitution

## Core Principles

### I. Desktop-First Design
Every component and feature MUST be optimized for desktop interaction patterns. Mouse navigation, keyboard shortcuts, and window management are primary concerns. Touch interaction is secondary. All UI elements MUST be appropriately sized for desktop use (minimum 24px click targets, proper spacing for mouse precision).

### II. Performance & Responsiveness
Application MUST maintain 60 FPS during all animations and transitions. Startup time MUST be under 2 seconds on modern hardware. Memory usage MUST NOT exceed 200MB baseline. All data operations MUST complete within 500ms or show progress indicators. Background tasks MUST NOT block the UI thread.

### III. Test-Driven Development (NON-NEGOTIABLE)
TDD mandatory: Tests written → User approved → Tests fail → Then implement. Red-Green-Refactor cycle strictly enforced. Every feature MUST have unit tests achieving 90%+ coverage. Integration tests required for all data flows and user interactions. Performance tests required for all optimization targets.

### IV. Cross-Platform Compatibility
Application MUST run on Windows 10+ as primary target. Code MUST be structured to enable future macOS and Linux ports. All platform-specific code MUST be abstracted behind interfaces. File paths, networking, and system APIs MUST use cross-platform abstractions. No Windows-only dependencies without justified alternatives.

### V. User Experience & Accessibility
Application MUST be fully keyboard navigable. Screen reader compatibility required via semantic markup and ARIA labels. High contrast mode support mandatory. Font scaling MUST respect system preferences. Error messages MUST be user-friendly with actionable guidance. Loading states and feedback MUST be immediate and clear.

## Security Requirements

All user data MUST be encrypted at rest using industry-standard algorithms. Network communications MUST use HTTPS/TLS 1.3+. Input validation required on all user-provided data. No credentials or sensitive data stored in plaintext. Audit logging required for all data access and modifications. Regular security dependency updates mandatory.

## Development Workflow

Code reviews MUST verify compliance with all constitutional principles. Automated testing MUST pass before any merge. Performance benchmarks MUST be validated for performance-critical changes. Breaking changes require architectural review and migration plan. All commits MUST include issue reference and follow conventional commit format.

## Governance

This constitution supersedes all other development practices and guidelines. Amendments require documentation of impact, approval from project maintainers, and migration plan for existing code. All PRs and code reviews MUST verify constitutional compliance. Complexity deviations MUST be explicitly justified against simpler alternatives. Use `.claude/commands/` for runtime development guidance and agent instructions.

**Version**: 1.0.0 | **Ratified**: 2025-09-23 | **Last Amended**: 2025-09-23