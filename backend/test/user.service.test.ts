import { describe, expect, it } from 'vitest';
import { createUserService } from '../src/services/user.service.js';
import type { UserRepository } from '../src/repositories/user.repository.js';

const createRepository = (): UserRepository => {
  const store: Array<any> = [];

  return {
    async create(data) {
      const record = {
        id: `user-${store.length + 1}`,
        isActive: true,
        deletedAt: null,
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
        updatedAt: new Date('2026-01-01T00:00:00.000Z'),
        ...data
      };
      store.push(record);
      return record;
    },
    async update(id, data) {
      const index = store.findIndex((item) => item.id === id);
      if (index === -1) {
        throw new Error('not found');
      }
      store[index] = {
        ...store[index],
        ...data,
        updatedAt: new Date('2026-01-02T00:00:00.000Z')
      };
      return store[index];
    },
    async findById(id) {
      return store.find((item) => item.id === id) ?? null;
    },
    async findMany() {
      return [...store];
    },
    async count() {
      return store.length;
    },
    async softDelete(id) {
      const index = store.findIndex((item) => item.id === id);
      if (index === -1) {
        throw new Error('not found');
      }
      store[index] = {
        ...store[index],
        deletedAt: new Date('2026-01-03T00:00:00.000Z'),
        isActive: false,
        updatedAt: new Date('2026-01-03T00:00:00.000Z')
      };
      return store[index];
    }
  };
};

describe('user service', () => {
  it('creates and normalizes user data', async () => {
    const service = createUserService(createRepository());

    const result = await service.create({
      name: '  Alice  ',
      email: 'ALICE@example.com',
      primaryMobile: '98765-43210',
      secondaryMobile: ' 91234 56789 ',
      aadhaar: '1234 5678 9012',
      pan: 'abcde1234f',
      dateOfBirth: '1995-04-18',
      placeOfBirth: '  Mumbai ',
      currentAddress: '  Current Address ',
      permanentAddress: ' Permanent Address '
    });

    expect(result.email).toBe('alice@example.com');
    expect(result.primaryMobile).toBe('9876543210');
    expect(result.pan).toBe('ABCDE1234F');
  });

  it('paginates user results', async () => {
    const repository = createRepository();
    const service = createUserService(repository);

    await service.create({
      name: 'Alice',
      email: 'alice@example.com',
      primaryMobile: '9876543210',
      aadhaar: '123456789012',
      pan: 'ABCDE1234F',
      dateOfBirth: '1995-04-18',
      placeOfBirth: 'Mumbai',
      currentAddress: 'Current Address',
      permanentAddress: 'Permanent Address'
    });

    const result = await service.list({ page: 1, limit: 10, search: '' });
    expect(result.meta.total).toBe(1);
    expect(result.data[0]?.email).toBe('alice@example.com');
  });

  it('soft deletes a user', async () => {
    const repository = createRepository();
    const service = createUserService(repository);

    const created = await service.create({
      name: 'Bob',
      email: 'bob@example.com',
      primaryMobile: '9876543211',
      aadhaar: '123456789013',
      pan: 'ABCDE1234G',
      dateOfBirth: '1990-01-01',
      placeOfBirth: 'Delhi',
      currentAddress: 'Current Address',
      permanentAddress: 'Permanent Address'
    });

    const deleted = await service.delete(created.id);
    expect(deleted.isActive).toBe(false);
    expect(deleted.deletedAt).not.toBeNull();
  });
});