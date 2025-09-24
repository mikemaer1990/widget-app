# Tasks: Customizable Windows Desktop Dashboard

**Input**: Design documents from `C:\Users\mike_\Documents\apps\windows-dashboard\specs\001-i-want-to\`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → Tech stack: TypeScript, Electron, React, React DnD, TailwindCSS, Zustand
   → Storage: SQLite for caching, JSON for preferences
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks
   → contracts/: widget-api.json, preferences-api.json → contract test tasks
   → research.md: Extract decisions → setup tasks
3. Generate tasks by category:
   → Setup: Electron project init, dependencies, linting
   → Tests: contract tests, integration tests
   → Core: models, services, widget components
   → Integration: DB, API services, system integration
   → Polish: unit tests, performance, documentation
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All contracts have tests? ✓
   → All entities have models? ✓
   → All endpoints implemented? ✓
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Single project**: `src/`, `tests/` at repository root
- Project structure follows Electron + React desktop application

## Phase 3.1: Setup
- [x] T001 Create Electron + React project structure with TypeScript configuration
- [x] T002 Initialize Node.js project with Electron, React, TailwindCSS, Zustand, React DnD dependencies
- [x] T003 [P] Configure ESLint, Prettier, and TypeScript strict mode
- [x] T004 [P] Setup Jest and React Testing Library for unit testing
- [x] T005 [P] Configure Playwright for end-to-end testing
- [x] T006 Setup SQLite database with sqlite3 for data caching

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**
- [x] T007 [P] Contract test for GET /api/widgets in tests/contract/test_widget_api_get.spec.ts
- [x] T008 [P] Contract test for POST /api/widgets in tests/contract/test_widget_api_post.spec.ts
- [x] T009 [P] Contract test for PUT /api/widgets/{id} in tests/contract/test_widget_api_put.spec.ts
- [x] T010 [P] Contract test for DELETE /api/widgets/{id} in tests/contract/test_widget_api_delete.spec.ts
- [x] T011 [P] Contract test for GET /api/widgets/{id}/data in tests/contract/test_widget_data.spec.ts
- [x] T012 [P] Contract test for GET /api/preferences in tests/contract/test_preferences_get.spec.ts
- [x] T013 [P] Contract test for PUT /api/preferences in tests/contract/test_preferences_put.spec.ts
- [x] T014 [P] Integration test for daily market check scenario in tests/integration/test_market_check.spec.ts
- [x] T015 [P] Integration test for weather planning scenario in tests/integration/test_weather_planning.spec.ts
- [x] T016 [P] Integration test for sports score checking in tests/integration/test_sports_scores.spec.ts
- [x] T017 [P] Integration test for widget customization in tests/integration/test_widget_customization.spec.ts
- [x] T018 [P] Integration test for offline functionality in tests/integration/test_offline_mode.spec.ts

## Phase 3.3: Core Implementation (ONLY after tests are failing)
- [ ] T019 [P] Widget model interface and types in src/models/Widget.ts
- [ ] T020 [P] UserPreferences model interface in src/models/UserPreferences.ts
- [ ] T021 [P] CacheEntry model interface in src/models/CacheEntry.ts
- [ ] T022 [P] ApiCallLog model interface in src/models/ApiCallLog.ts
- [ ] T023 [P] WidgetConfig polymorphic interfaces in src/models/WidgetConfig.ts
- [ ] T024 [P] Database schema setup in src/services/database/schema.sql
- [ ] T025 DatabaseService for SQLite operations in src/services/DatabaseService.ts
- [ ] T026 WidgetService for widget CRUD operations in src/services/WidgetService.ts
- [ ] T027 PreferencesService for user preferences in src/services/PreferencesService.ts
- [ ] T028 [P] StockApiService for Alpha Vantage integration in src/services/api/StockApiService.ts
- [ ] T029 [P] WeatherApiService for OpenWeatherMap integration in src/services/api/WeatherApiService.ts
- [ ] T030 [P] SportsApiService for ESPN API integration in src/services/api/SportsApiService.ts
- [ ] T031 [P] QuotesApiService for quote APIs integration in src/services/api/QuotesApiService.ts
- [ ] T032 [P] DaylightApiService for sunrise/sunset data in src/services/api/DaylightApiService.ts
- [ ] T033 CacheService for API response caching in src/services/CacheService.ts

## Phase 3.4: React Components
- [ ] T034 [P] BaseWidget component in src/components/widgets/BaseWidget.tsx
- [ ] T035 [P] StockWidget component in src/components/widgets/StockWidget.tsx
- [ ] T036 [P] WeatherWidget component in src/components/widgets/WeatherWidget.tsx
- [ ] T037 [P] SportsWidget component in src/components/widgets/SportsWidget.tsx
- [ ] T038 [P] QuotesWidget component in src/components/widgets/QuotesWidget.tsx
- [ ] T039 [P] DaylightWidget component in src/components/widgets/DaylightWidget.tsx
- [ ] T040 Dashboard layout component with React DnD in src/components/Dashboard.tsx
- [ ] T041 WidgetContainer with drag and resize in src/components/WidgetContainer.tsx
- [ ] T042 [P] SettingsModal component in src/components/SettingsModal.tsx
- [ ] T043 [P] SystemTray menu component in src/components/SystemTray.tsx

## Phase 3.5: State Management & Hooks
- [ ] T044 Zustand store for application state in src/store/appStore.ts
- [ ] T045 [P] useWidget hook for widget state management in src/hooks/useWidget.ts
- [ ] T046 [P] usePreferences hook for user preferences in src/hooks/usePreferences.ts
- [ ] T047 [P] useDragAndDrop hook for widget positioning in src/hooks/useDragAndDrop.ts
- [ ] T048 [P] useApiCache hook for data caching in src/hooks/useApiCache.ts

## Phase 3.6: API Routes & Integration
- [ ] T049 Widget API router implementation in src/api/widgetRouter.ts
- [ ] T050 Preferences API router implementation in src/api/preferencesRouter.ts
- [ ] T051 API middleware for error handling in src/api/middleware/errorHandler.ts
- [ ] T052 API middleware for request validation in src/api/middleware/validator.ts

## Phase 3.7: Electron Integration
- [ ] T053 Main Electron process setup in src/main/main.ts
- [ ] T054 IPC handlers for widget operations in src/main/ipc/widgetHandlers.ts
- [ ] T055 IPC handlers for preferences in src/main/ipc/preferencesHandlers.ts
- [ ] T056 System tray integration in src/main/systemTray.ts
- [ ] T057 Auto-start Windows integration in src/main/autoStart.ts
- [ ] T058 Window state management in src/main/windowManager.ts

## Phase 3.8: Polish
- [ ] T059 [P] Unit tests for Widget model validation in tests/unit/test_widget_model.spec.ts
- [ ] T060 [P] Unit tests for API services in tests/unit/test_api_services.spec.ts
- [ ] T061 [P] Unit tests for React components in tests/unit/test_components.spec.ts
- [ ] T062 [P] Performance tests for 60 FPS animations in tests/performance/test_animations.spec.ts
- [ ] T063 [P] Performance tests for startup time in tests/performance/test_startup.spec.ts
- [ ] T064 [P] Memory usage performance tests in tests/performance/test_memory.spec.ts
- [ ] T065 Error boundary component in src/components/ErrorBoundary.tsx
- [ ] T066 Loading states and error handling in src/components/LoadingStates.tsx
- [ ] T067 Accessibility features and ARIA labels in src/utils/accessibility.ts
- [ ] T068 [P] Update README.md with installation and usage instructions
- [ ] T069 [P] Create CHANGELOG.md for version tracking

## Dependencies
- Setup (T001-T006) before all other tasks
- Tests (T007-T018) before implementation (T019-T058)
- Models (T019-T023) before services (T025-T033)
- Services before components (T034-T043)
- Components before state management (T044-T048)
- State management before API routes (T049-T052)
- API routes before Electron integration (T053-T058)
- All core implementation before polish (T059-T069)

## Parallel Example
```bash
# Launch T007-T018 together (Contract and Integration Tests):
Task: "Contract test for GET /api/widgets in tests/contract/test_widget_api_get.spec.ts"
Task: "Contract test for POST /api/widgets in tests/contract/test_widget_api_post.spec.ts"
Task: "Contract test for PUT /api/widgets/{id} in tests/contract/test_widget_api_put.spec.ts"
Task: "Integration test for daily market check scenario in tests/integration/test_market_check.spec.ts"
Task: "Integration test for widget customization in tests/integration/test_widget_customization.spec.ts"

# Launch T019-T023 together (Model Interfaces):
Task: "Widget model interface and types in src/models/Widget.ts"
Task: "UserPreferences model interface in src/models/UserPreferences.ts"
Task: "CacheEntry model interface in src/models/CacheEntry.ts"
Task: "WidgetConfig polymorphic interfaces in src/models/WidgetConfig.ts"

# Launch T028-T032 together (API Services):
Task: "StockApiService for Alpha Vantage integration in src/services/api/StockApiService.ts"
Task: "WeatherApiService for OpenWeatherMap integration in src/services/api/WeatherApiService.ts"
Task: "SportsApiService for ESPN API integration in src/services/api/SportsApiService.ts"
Task: "QuotesApiService for quote APIs integration in src/services/api/QuotesApiService.ts"
```

## Notes
- [P] tasks = different files, no dependencies
- Verify tests fail before implementing
- Commit after each task
- Follow TDD: Red-Green-Refactor cycle
- Avoid: vague tasks, same file conflicts

## Task Generation Rules
*Applied during main() execution*

1. **From Contracts**:
   - widget-api.json → 5 contract test tasks [P] (T007-T011)
   - preferences-api.json → 2 contract test tasks [P] (T012-T013)

2. **From Data Model**:
   - Widget entity → model creation task [P] (T019)
   - UserPreferences entity → model creation task [P] (T020)
   - CacheEntry entity → model creation task [P] (T021)
   - ApiCallLog entity → model creation task [P] (T022)

3. **From User Stories**:
   - 5 scenarios → 5 integration tests [P] (T014-T018)
   - Widget customization → component tasks (T040-T041)

4. **Ordering**:
   - Setup → Tests → Models → Services → Components → Integration → Polish
   - Dependencies prevent parallel execution where needed

## Validation Checklist
*GATE: Checked by main() before returning*

- [x] All contracts have corresponding tests (T007-T013)
- [x] All entities have model tasks (T019-T023)
- [x] All tests come before implementation
- [x] Parallel tasks truly independent
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task