import type { UserRecord, UserResponse } from '../types/user.js';

export const mapUserToResponse = (user: UserRecord): UserResponse => ({
  ...user,
  dateOfBirth: user.dateOfBirth.toISOString(),
  deletedAt: user.deletedAt ? user.deletedAt.toISOString() : null,
  createdAt: user.createdAt.toISOString(),
  updatedAt: user.updatedAt.toISOString()
});