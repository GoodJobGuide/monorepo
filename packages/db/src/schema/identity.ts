import { index, pgTable, primaryKey, uniqueIndex, uuid, varchar } from 'drizzle-orm/pg-core'

import {
  bigIntId,
  bigIntRef,
  boolField,
  createdAt,
  intField,
  longText,
  nameField,
  nullableTimestamp,
  smallIntField,
  updatedAt,
} from './shared'

export const v1Users = pgTable('v1_biz_users', {
  id: bigIntId(),
  username: varchar('username', { length: 50 }).notNull(),
  nickname: varchar('nickname', { length: 80 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  passwordHash: varchar('password_hash', { length: 255 }),
  pwdHashVersion: smallIntField('pwd_hash_version'),
  userSalt: uuid('user_salt').defaultRandom().notNull(),
  pwdChangeCount: intField('pwd_change_count'),
  lastPwdChangeAt: nullableTimestamp('last_pwd_change_at'),
  pwdResetCount: intField('pwd_reset_count'),
  lastPwdResetAt: nullableTimestamp('last_pwd_reset_at'),
  avatarUrl: longText('avatar_url'),
  bio: longText('bio'),
  isVerified: boolField('is_verified', false),
  isBanned: boolField('is_banned', false),
  deletedAt: nullableTimestamp('deleted_at'),
  metadata: longText('metadata'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  usernameUnique: uniqueIndex('v1_users_username_unique').on(table.username),
  emailUnique: uniqueIndex('v1_users_email_unique').on(table.email),
  userSaltUnique: uniqueIndex('v1_users_user_salt_unique').on(table.userSalt),
}))

export const v1Roles = pgTable('v1_sys_roles', {
  id: bigIntId(),
  code: varchar('code', { length: 64 }).notNull(),
  name: nameField(),
  description: longText('description'),
  isActive: boolField('is_active', true),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  codeUnique: uniqueIndex('v1_roles_code_unique').on(table.code),
}))

export const v1Permissions = pgTable('v1_sys_permissions', {
  id: bigIntId(),
  code: varchar('code', { length: 96 }).notNull(),
  name: nameField(),
  description: longText('description'),
  createdAt: createdAt(),
}, table => ({
  codeUnique: uniqueIndex('v1_permissions_code_unique').on(table.code),
}))

export const v1UserRoles = pgTable('v1_sys_user_roles', {
  userId: bigIntRef('user_id').notNull().references(() => v1Users.id, { onDelete: 'cascade' }),
  roleId: bigIntRef('role_id').notNull().references(() => v1Roles.id, { onDelete: 'cascade' }),
  assignedBy: bigIntRef('assigned_by').references(() => v1Users.id, { onDelete: 'set null' }),
  createdAt: createdAt(),
}, table => ({
  pk: primaryKey({ columns: [table.userId, table.roleId], name: 'v1_user_roles_pk' }),
  roleIndex: index('v1_user_roles_role_idx').on(table.roleId),
}))

export const v1RolePermissions = pgTable('v1_sys_role_permissions', {
  roleId: bigIntRef('role_id').notNull().references(() => v1Roles.id, { onDelete: 'cascade' }),
  permissionId: bigIntRef('permission_id')
    .notNull()
    .references(() => v1Permissions.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
}, table => ({
  pk: primaryKey({
    columns: [table.roleId, table.permissionId],
    name: 'v1_role_permissions_pk',
  }),
}))
