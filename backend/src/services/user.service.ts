import { Prisma } from '@prisma/client';
import { ConflictError, NotFoundError } from '../errors/app-error.js';
import { createUserSchema, paginationSchema, updateUserSchema, type CreateUserInput, type UpdateUserInput } from '../validation/user.schema.js';
import type { PaginationResponse, UserResponse } from '../types/user.js';
import { mapUserToResponse } from '../utils/user-mapper.js';
import type { UserRepository } from '../repositories/user.repository.js';

export type UserService = {
  create(input: CreateUserInput): Promise<UserResponse>;
  update(id: string, input: UpdateUserInput): Promise<UserResponse>;
  list(query: unknown): Promise<PaginationResponse<UserResponse>>;
  getById(id: string): Promise<UserResponse>;
  delete(id: string): Promise<UserResponse>;
};

const mapPrismaConflict = (error: unknown) => {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    const fields = Array.isArray(error.meta?.target) ? error.meta?.target.join(', ') : 'unique field';
    throw new ConflictError(`A record already exists for ${fields}`);
  }

  throw error;
};

const normalizePayload = <T extends Record<string, unknown>>(input: T) => ({
  ...input,
  email: typeof input.email === 'string' ? input.email.trim().toLowerCase() : input.email,
  name: typeof input.name === 'string' ? input.name.trim() : input.name,
  placeOfBirth: typeof input.placeOfBirth === 'string' ? input.placeOfBirth.trim() : input.placeOfBirth,
  currentAddress: typeof input.currentAddress === 'string' ? input.currentAddress.trim() : input.currentAddress,
  permanentAddress: typeof input.permanentAddress === 'string' ? input.permanentAddress.trim() : input.permanentAddress,
  aadhaar: typeof input.aadhaar === 'string' ? input.aadhaar.replace(/\D/g, '') : input.aadhaar,
  pan: typeof input.pan === 'string' ? input.pan.trim().toUpperCase() : input.pan,
  primaryMobile: typeof input.primaryMobile === 'string' ? input.primaryMobile.replace(/\D/g, '') : input.primaryMobile,
  secondaryMobile: typeof input.secondaryMobile === 'string' ? input.secondaryMobile.replace(/\D/g, '') : input.secondaryMobile
});

export const createUserService = (repository: UserRepository): UserService => ({
  async create(input) {
    const payload = createUserSchema.parse(normalizePayload(input));

    try {
      const created = await repository.create(payload as never);
      return mapUserToResponse(created);
    } catch (error) {
      mapPrismaConflict(error);
      throw error;
    }
  },

  async update(id, input) {
    const payload = updateUserSchema.parse(normalizePayload(input));

    const existing = await repository.findById(id);
    if (!existing) {
      throw new NotFoundError('User not found');
    }

    try {
      const updated = await repository.update(id, payload as never);
      return mapUserToResponse(updated);
    } catch (error) {
      mapPrismaConflict(error);
      throw error;
    }
  },

  async list(query) {
    const { page, limit, search } = paginationSchema.parse(query ?? {});
    const [users, total] = await Promise.all([
      repository.findMany({ page, limit, search }),
      repository.count({ search })
    ]);

    return {
      data: users.map(mapUserToResponse),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit))
      }
    };
  },

  async getById(id) {
    const user = await repository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    return mapUserToResponse(user);
  },

  async delete(id) {
    const user = await repository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    const deleted = await repository.softDelete(id);
    return mapUserToResponse(deleted);
  }
});