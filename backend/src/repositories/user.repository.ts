import type { Prisma, User } from '@prisma/client';
import { prisma } from '../db/prisma.js';

export type UserRepository = {
  create(data: Prisma.UserCreateInput): Promise<User>;
  update(id: string, data: Prisma.UserUpdateInput): Promise<User>;
  findById(id: string): Promise<User | null>;
  findMany(args: { page: number; limit: number; search: string }): Promise<User[]>;
  count(args: { search: string }): Promise<number>;
  softDelete(id: string): Promise<User>;
};

const buildSearchFilter = (search: string): Prisma.UserWhereInput | undefined => {
  if (!search) {
    return undefined;
  }

  return {
    OR: [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { primaryMobile: { contains: search } },
      { aadhaar: { contains: search } },
      { pan: { contains: search, mode: 'insensitive' } }
    ]
  };
};

export const userRepository: UserRepository = {
  create(data) {
    return prisma.user.create({ data });
  },
  update(id, data) {
    return prisma.user.update({ where: { id }, data });
  },
  findById(id) {
    return prisma.user.findFirst({ where: { id, deletedAt: null } });
  },
  findMany({ page, limit, search }) {
    const where = {
      deletedAt: null,
      ...buildSearchFilter(search)
    } satisfies Prisma.UserWhereInput;

    return prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    });
  },
  count({ search }) {
    const where = {
      deletedAt: null,
      ...buildSearchFilter(search)
    } satisfies Prisma.UserWhereInput;

    return prisma.user.count({ where });
  },
  softDelete(id) {
    return prisma.user.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false }
    });
  }
};