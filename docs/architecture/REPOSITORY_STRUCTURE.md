# Repository Structure

Use one monorepo with lowercase, descriptive directory names and clear ownership.

~~~text
.
├── apps/
│   ├── customer/       # HOP KUPAC
│   ├── partner/        # HOP PARTNER
│   ├── driver/         # HOP DRIVER
│   ├── admin/          # HOP ADMIN
│   ├── web/            # HOP WEB
│   ├── api/            # modular backend API
│   └── worker/         # asynchronous jobs
├── packages/
│   ├── ui/             # reusable accessible UI primitives
│   ├── design-tokens/  # HOP CLUB tokens and themes
│   ├── contracts/      # API schemas and DTOs
│   ├── api-client/     # typed API client
│   ├── domain/         # shared pure domain logic only
│   ├── database/       # schema, migrations and seed strategy
│   ├── integrations/   # vendor adapters
│   └── testing/        # shared test fixtures/utilities
├── brand/
│   ├── guidelines/
│   ├── design-system/
│   ├── assets/source/
│   ├── assets/exports/jpg/
│   └── icons/
├── infra/
│   ├── local/
│   ├── cloud/
│   └── monitoring/
├── docs/
│   ├── product/
│   ├── architecture/
│   ├── decisions/
│   └── operations/
├── tests/
└── .github/
~~~

## Application ownership

Each app owns its routing, screen composition, app-specific state and interaction flows. Shared components belong in packages/ui only when genuinely reused. Avoid a universal component library that obscures each interface's distinct needs.

## API ownership

The API is organized by business capability, not only by technical layer. Each module owns its use cases, domain rules, persistence boundary, events and tests. See BACKEND_MODULES.md.

## Package policy

Create a shared package only when at least two consumers need the same stable capability. Keep feature-specific code inside its app or API module. Avoid turning every helper into a package.

## Brand assets

Keep editable source assets separate from delivery exports. SVG/vector files are the source of truth for marks and icons; JPG exports are for preview and approved raster-use cases. JPG cannot replace scalable or transparent source artwork.

## Naming

- Directories: lowercase kebab-case.
- ADRs: ADR-NNNN-short-title.md.
- API fields: stable machine-readable names; localize display labels in interfaces.
- Environment variables: uppercase with underscores.
- Secrets are never committed.
