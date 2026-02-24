import { pgTable, text, timestamp, uuid, varchar, jsonb, boolean, integer, index, uniqueIndex, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const userRoleEnum = pgEnum('user_role', ['free', 'pro', 'enterprise']);
export const workspaceRoleEnum = pgEnum('workspace_role', ['owner', 'editor', 'viewer', 'commenter']);
export const sessionStatusEnum = pgEnum('session_status', ['active', 'paused', 'ended']);
export const executionStatusEnum = pgEnum('execution_status', ['queued', 'running', 'completed', 'failed', 'timeout']);
export const problemDifficultyEnum = pgEnum('problem_difficulty', ['easy', 'medium', 'hard']);

// Users table
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  username: varchar('username', { length: 50 }).notNull().unique(),
  passwordHash: text('password_hash'),
  fullName: varchar('full_name', { length: 255 }),
  avatarUrl: text('avatar_url'),
  role: userRoleEnum('role').default('free').notNull(),
  githubId: varchar('github_id', { length: 255 }),
  githubAccessToken: text('github_access_token'),
  emailVerified: boolean('email_verified').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  emailIdx: uniqueIndex('email_idx').on(table.email),
  usernameIdx: uniqueIndex('username_idx').on(table.username),
  githubIdIdx: index('github_id_idx').on(table.githubId),
}));

// Workspaces table
export const workspaces = pgTable('workspaces', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  ownerId: uuid('owner_id').references(() => users.id).notNull(),
  visibility: varchar('visibility', { length: 20 }).default('private').notNull(),
  githubRepoUrl: text('github_repo_url'),
  template: varchar('template', { length: 50 }),
  environment: jsonb('environment').$type<Record<string, string>>(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  ownerIdx: index('workspace_owner_idx').on(table.ownerId),
}));

// Workspace members
export const workspaceMembers = pgTable('workspace_members', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id').references(() => workspaces.id, { onDelete: 'cascade' }).notNull(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  role: workspaceRoleEnum('role').default('viewer').notNull(),
  joinedAt: timestamp('joined_at').defaultNow().notNull(),
}, (table) => ({
  workspaceUserIdx: uniqueIndex('workspace_user_idx').on(table.workspaceId, table.userId),
}));

// Files table
export const files = pgTable('files', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id').references(() => workspaces.id, { onDelete: 'cascade' }).notNull(),
  path: text('path').notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  content: text('content'),
  language: varchar('language', { length: 50 }),
  isDirectory: boolean('is_directory').default(false).notNull(),
  parentId: uuid('parent_id'),
  lockedBy: uuid('locked_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  workspacePathIdx: uniqueIndex('workspace_path_idx').on(table.workspaceId, table.path),
  workspaceIdx: index('file_workspace_idx').on(table.workspaceId),
}));

// Coding sessions
export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id').references(() => workspaces.id, { onDelete: 'cascade' }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  status: sessionStatusEnum('status').default('active').notNull(),
  recordingEnabled: boolean('recording_enabled').default(false).notNull(),
  recordingUrl: text('recording_url'),
  startedAt: timestamp('started_at').defaultNow().notNull(),
  endedAt: timestamp('ended_at'),
  metadata: jsonb('metadata').$type<Record<string, any>>(),
}, (table) => ({
  workspaceIdx: index('session_workspace_idx').on(table.workspaceId),
}));

// Session participants
export const sessionParticipants = pgTable('session_participants', {
  id: uuid('id').primaryKey().defaultRandom(),
  sessionId: uuid('session_id').references(() => sessions.id, { onDelete: 'cascade' }).notNull(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  joinedAt: timestamp('joined_at').defaultNow().notNull(),
  leftAt: timestamp('left_at'),
  cursorColor: varchar('cursor_color', { length: 7 }),
}, (table) => ({
  sessionUserIdx: uniqueIndex('session_user_idx').on(table.sessionId, table.userId),
}));

// Problems (LeetCode-style)
export const problems = pgTable('problems', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: varchar('title', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  description: text('description').notNull(),
  difficulty: problemDifficultyEnum('difficulty').notNull(),
  tags: jsonb('tags').$type<string[]>(),
  constraints: text('constraints'),
  examples: jsonb('examples').$type<Array<{ input: string; output: string; explanation?: string }>>(),
  starterCode: jsonb('starter_code').$type<Record<string, string>>(),
  testCases: jsonb('test_cases').$type<Array<{ input: string; output: string }>>(),
  hints: jsonb('hints').$type<string[]>(),
  acceptanceRate: integer('acceptance_rate'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  slugIdx: uniqueIndex('problem_slug_idx').on(table.slug),
}));

// Submissions
export const submissions = pgTable('submissions', {
  id: uuid('id').primaryKey().defaultRandom(),
  problemId: uuid('problem_id').references(() => problems.id).notNull(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  sessionId: uuid('session_id').references(() => sessions.id),
  code: text('code').notNull(),
  language: varchar('language', { length: 50 }).notNull(),
  status: executionStatusEnum('status').notNull(),
  output: text('output'),
  testResults: jsonb('test_results').$type<Array<{ passed: boolean; input: string; expected: string; actual: string }>>(),
  executionTime: integer('execution_time'),
  memoryUsed: integer('memory_used'),
  submittedAt: timestamp('submitted_at').defaultNow().notNull(),
}, (table) => ({
  userIdx: index('submission_user_idx').on(table.userId),
  problemIdx: index('submission_problem_idx').on(table.problemId),
}));

// Code executions
export const executions = pgTable('executions', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id').references(() => workspaces.id),
  userId: uuid('user_id').references(() => users.id).notNull(),
  code: text('code').notNull(),
  language: varchar('language', { length: 50 }).notNull(),
  stdin: text('stdin'),
  status: executionStatusEnum('status').notNull(),
  stdout: text('stdout'),
  stderr: text('stderr'),
  exitCode: integer('exit_code'),
  executionTime: integer('execution_time'),
  memoryUsed: integer('memory_used'),
  containerId: varchar('container_id', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  userIdx: index('execution_user_idx').on(table.userId),
  statusIdx: index('execution_status_idx').on(table.status),
}));

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  workspaces: many(workspaces),
  workspaceMembers: many(workspaceMembers),
  submissions: many(submissions),
  executions: many(executions),
}));

export const workspacesRelations = relations(workspaces, ({ one, many }) => ({
  owner: one(users, {
    fields: [workspaces.ownerId],
    references: [users.id],
  }),
  members: many(workspaceMembers),
  files: many(files),
  sessions: many(sessions),
}));

export const workspaceMembersRelations = relations(workspaceMembers, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [workspaceMembers.workspaceId],
    references: [workspaces.id],
  }),
  user: one(users, {
    fields: [workspaceMembers.userId],
    references: [users.id],
  }),
}));

export const filesRelations = relations(files, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [files.workspaceId],
    references: [workspaces.id],
  }),
}));

export const sessionsRelations = relations(sessions, ({ one, many }) => ({
  workspace: one(workspaces, {
    fields: [sessions.workspaceId],
    references: [workspaces.id],
  }),
  participants: many(sessionParticipants),
}));

export const problemsRelations = relations(problems, ({ many }) => ({
  submissions: many(submissions),
}));

export const submissionsRelations = relations(submissions, ({ one }) => ({
  problem: one(problems, {
    fields: [submissions.problemId],
    references: [problems.id],
  }),
  user: one(users, {
    fields: [submissions.userId],
    references: [users.id],
  }),
}));
