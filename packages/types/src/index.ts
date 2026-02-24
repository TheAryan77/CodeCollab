import { z } from 'zod';

// User types
export const userRoleSchema = z.enum(['free', 'pro', 'enterprise']);
export const workspaceRoleSchema = z.enum(['owner', 'editor', 'viewer', 'commenter']);

export const userSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  username: z.string().min(3).max(50),
  fullName: z.string().optional(),
  avatarUrl: z.string().url().optional(),
  role: userRoleSchema,
  githubId: z.string().optional(),
  emailVerified: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const createUserSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(50),
  password: z.string().min(8),
  fullName: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

// Workspace types
export const workspaceVisibilitySchema = z.enum(['private', 'public', 'team']);

export const workspaceSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  ownerId: z.string().uuid(),
  visibility: workspaceVisibilitySchema,
  githubRepoUrl: z.string().url().optional(),
  template: z.string().optional(),
  environment: z.record(z.string()).optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const createWorkspaceSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  visibility: workspaceVisibilitySchema.default('private'),
  githubRepoUrl: z.string().url().optional(),
  template: z.string().optional(),
  environment: z.record(z.string()).optional(),
});

// File types
export const fileSchema = z.object({
  id: z.string().uuid(),
  workspaceId: z.string().uuid(),
  path: z.string(),
  name: z.string(),
  content: z.string().optional(),
  language: z.string().optional(),
  isDirectory: z.boolean(),
  parentId: z.string().uuid().optional(),
  lockedBy: z.string().uuid().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const createFileSchema = z.object({
  workspaceId: z.string().uuid(),
  path: z.string(),
  name: z.string(),
  content: z.string().optional(),
  language: z.string().optional(),
  isDirectory: z.boolean().default(false),
  parentId: z.string().uuid().optional(),
});

// Session types
export const sessionStatusSchema = z.enum(['active', 'paused', 'ended']);

export const sessionSchema = z.object({
  id: z.string().uuid(),
  workspaceId: z.string().uuid(),
  name: z.string(),
  status: sessionStatusSchema,
  recordingEnabled: z.boolean(),
  recordingUrl: z.string().url().optional(),
  startedAt: z.date(),
  endedAt: z.date().optional(),
  metadata: z.record(z.any()).optional(),
});

export const createSessionSchema = z.object({
  workspaceId: z.string().uuid(),
  name: z.string(),
  recordingEnabled: z.boolean().default(false),
  metadata: z.record(z.any()).optional(),
});

// Problem types
export const problemDifficultySchema = z.enum(['easy', 'medium', 'hard']);

export const problemExampleSchema = z.object({
  input: z.string(),
  output: z.string(),
  explanation: z.string().optional(),
});

export const problemTestCaseSchema = z.object({
  input: z.string(),
  output: z.string(),
});

export const problemSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  slug: z.string(),
  description: z.string(),
  difficulty: problemDifficultySchema,
  tags: z.array(z.string()).optional(),
  constraints: z.string().optional(),
  examples: z.array(problemExampleSchema).optional(),
  starterCode: z.record(z.string()).optional(),
  testCases: z.array(problemTestCaseSchema).optional(),
  hints: z.array(z.string()).optional(),
  acceptanceRate: z.number().optional(),
  createdAt: z.date(),
});

// Execution types
export const executionStatusSchema = z.enum(['queued', 'running', 'completed', 'failed', 'timeout']);
export const languageSchema = z.enum([
  'javascript', 'typescript', 'python', 'java', 'cpp', 'c', 'go', 'rust',
  'ruby', 'php', 'swift', 'kotlin', 'scala', 'csharp', 'bash', 'sql'
]);

export const executeCodeSchema = z.object({
  code: z.string(),
  language: languageSchema,
  stdin: z.string().optional(),
  workspaceId: z.string().uuid().optional(),
});

export const executionResultSchema = z.object({
  id: z.string().uuid(),
  status: executionStatusSchema,
  stdout: z.string().optional(),
  stderr: z.string().optional(),
  exitCode: z.number().optional(),
  executionTime: z.number().optional(),
  memoryUsed: z.number().optional(),
});

// WebSocket message types
export const wsMessageTypeSchema = z.enum([
  'join', 'leave', 'cursor', 'edit', 'sync', 'typing', 'chat',
  'presence', 'file_lock', 'file_unlock', 'execution_start', 'execution_result'
]);

export const wsMessageSchema = z.object({
  type: wsMessageTypeSchema,
  payload: z.any(),
  timestamp: z.number(),
  userId: z.string().uuid().optional(),
  sessionId: z.string().uuid().optional(),
});

export const cursorPositionSchema = z.object({
  fileId: z.string().uuid(),
  line: z.number(),
  column: z.number(),
  selection: z.object({
    start: z.object({ line: z.number(), column: z.number() }),
    end: z.object({ line: z.number(), column: z.number() }),
  }).optional(),
});

export const presenceSchema = z.object({
  userId: z.string().uuid(),
  username: z.string(),
  avatarUrl: z.string().optional(),
  color: z.string(),
  status: z.enum(['online', 'idle', 'away']),
  cursor: cursorPositionSchema.optional(),
});

// Type exports
export type User = z.infer<typeof userSchema>;
export type CreateUser = z.infer<typeof createUserSchema>;
export type Login = z.infer<typeof loginSchema>;
export type UserRole = z.infer<typeof userRoleSchema>;
export type WorkspaceRole = z.infer<typeof workspaceRoleSchema>;

export type Workspace = z.infer<typeof workspaceSchema>;
export type CreateWorkspace = z.infer<typeof createWorkspaceSchema>;

export type File = z.infer<typeof fileSchema>;
export type CreateFile = z.infer<typeof createFileSchema>;

export type Session = z.infer<typeof sessionSchema>;
export type CreateSession = z.infer<typeof createSessionSchema>;

export type Problem = z.infer<typeof problemSchema>;
export type ProblemDifficulty = z.infer<typeof problemDifficultySchema>;

export type ExecuteCode = z.infer<typeof executeCodeSchema>;
export type ExecutionResult = z.infer<typeof executionResultSchema>;
export type ExecutionStatus = z.infer<typeof executionStatusSchema>;
export type Language = z.infer<typeof languageSchema>;

export type WSMessage = z.infer<typeof wsMessageSchema>;
export type WSMessageType = z.infer<typeof wsMessageTypeSchema>;
export type CursorPosition = z.infer<typeof cursorPositionSchema>;
export type Presence = z.infer<typeof presenceSchema>;
