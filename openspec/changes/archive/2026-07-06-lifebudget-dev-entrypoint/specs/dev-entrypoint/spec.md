## ADDED Requirements

### Requirement: Browser entrypoint
The system MUST provide a browser entrypoint that Vite can serve at the root path.

#### Scenario: Root path loads successfully
- **WHEN** the user starts the dev server and opens `/`
- **THEN** the system MUST render a page instead of returning 404

### Requirement: Application bootstrap
The system MUST bootstrap the Vue application from a client-side entry file.

#### Scenario: App mounts on page load
- **WHEN** the browser loads the application entrypoint
- **THEN** the Vue app MUST mount to a DOM root element

### Requirement: Minimum app shell
The system MUST present a minimal app shell that exposes the LifeBudget core feature area.

#### Scenario: App shell is visible
- **WHEN** the application loads
- **THEN** the page MUST display a visible LifeBudget interface shell

#### Scenario: Core feature summary is accessible
- **WHEN** the app shell is rendered
- **THEN** the interface MUST expose the current budget and expense overview area

### Requirement: Dev build support
The system MUST include the configuration and dependencies required for Vite-based development.

#### Scenario: Dev server can start
- **WHEN** the user runs the dev script
- **THEN** the project MUST have the dependencies needed for Vite to start successfully

#### Scenario: Vue single-file components are supported
- **WHEN** the app uses Vue SFC files
- **THEN** the build tooling MUST support them in development
