# Contributing to CodeCollab Backend

## Development Setup

1. Run the setup script:
   ```bash
   ./setup.sh
   ```

2. Start development servers:
   ```bash
   pnpm dev
   ```

## Project Structure

### Apps

- **api** - REST API server (Express + TypeScript)
- **ws-server** - WebSocket server (Yjs collaboration)
- **executor** - Code execution service (Docker)

### Packages

- **@repo/database** - Database schema, client, migrations
- **@repo/types** - Shared types and Zod schemas

## Development Workflow

### Adding a New API Endpoint

1. Define types in `packages/types/src/index.ts`
2. Update database schema if needed in `packages/database/src/schema.ts`
3. Generate migrations: `pnpm --filter @repo/database db:generate`
4. Create route in `apps/api/src/routes/`
5. Register route in `apps/api/src/index.ts`

### Adding Database Tables

1. Edit `packages/database/src/schema.ts`
2. Generate migration: `pnpm --filter @repo/database db:generate`
3. Run migration: `pnpm --filter @repo/database db:migrate`
4. Update TypeScript types in `packages/types/src/index.ts`

### Adding WebSocket Events

1. Define event types in `packages/types/src/index.ts`
2. Handle in `apps/ws-server/src/index.ts` in `handleCustomMessage`
3. Broadcast to clients using `broadcastToWorkspace`

### Adding Code Execution Languages

1. Add language config to `LANGUAGE_CONFIGS` in `apps/executor/src/index.ts`
2. Update language enum in `packages/types/src/index.ts`
3. Test with sample code

## Code Style

- Use TypeScript strict mode
- Follow ESLint rules
- Use async/await over promises
- Handle errors with custom error classes
- Validate all inputs with Zod schemas

## Testing

```bash
# Type checking
pnpm check-types

# Linting
pnpm lint

# Build all packages
pnpm build
```

## Database

```bash
# View database in browser
pnpm --filter @repo/database db:studio

# Generate migrations
pnpm --filter @repo/database db:generate

# Run migrations
pnpm --filter @repo/database db:migrate

# Seed sample data
pnpm --filter @repo/database db:seed
```

## Debugging

### API Server
Add breakpoints and debug with VSCode or:
```bash
cd apps/api
node --inspect -r tsx/register src/index.ts
```

### WebSocket Server
```bash
cd apps/ws-server
node --inspect -r tsx/register src/index.ts
```

### Database Queries
Enable query logging in `packages/database/src/client.ts`

## Common Issues

### Port Already in Use
```bash
# Find and kill process
lsof -ti:3001 | xargs kill  # API
lsof -ti:3002 | xargs kill  # WebSocket
lsof -ti:3003 | xargs kill  # Executor
```

### Database Connection Issues
```bash
# Restart PostgreSQL
docker-compose -f docker-compose.dev.yml restart postgres

# Check logs
docker-compose -f docker-compose.dev.yml logs postgres
```

### Redis Connection Issues
```bash
# Restart Redis
docker-compose -f docker-compose.dev.yml restart redis

# Test connection
redis-cli ping
```

## Git Workflow

1. Create feature branch: `git checkout -b feature/your-feature`
2. Make changes and commit: `git commit -m "feat: add feature"`
3. Push branch: `git push origin feature/your-feature`
4. Create Pull Request

## Commit Message Format

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `refactor:` Code refactoring
- `perf:` Performance improvements
- `test:` Add tests
- `chore:` Maintenance tasks
