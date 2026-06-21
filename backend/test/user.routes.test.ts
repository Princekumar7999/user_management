import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import type { UserService } from '../src/services/user.service.js';

const mockService: UserService = {
  async create(input) {
    return {
      id: 'user-1',
      name: input.name,
      email: input.email,
      primaryMobile: input.primaryMobile,
      secondaryMobile: input.secondaryMobile ?? null,
      aadhaar: input.aadhaar,
      pan: input.pan,
      dateOfBirth: new Date(input.dateOfBirth).toISOString(),
      placeOfBirth: input.placeOfBirth,
      currentAddress: input.currentAddress,
      permanentAddress: input.permanentAddress,
      isActive: true,
      deletedAt: null,
      createdAt: new Date('2026-01-01T00:00:00.000Z').toISOString(),
      updatedAt: new Date('2026-01-01T00:00:00.000Z').toISOString()
    };
  },
  async update(id, input) {
    return {
      id,
      name: input.name ?? 'Alice',
      email: input.email ?? 'alice@example.com',
      primaryMobile: input.primaryMobile ?? '9876543210',
      secondaryMobile: input.secondaryMobile ?? null,
      aadhaar: input.aadhaar ?? '123456789012',
      pan: input.pan ?? 'ABCDE1234F',
      dateOfBirth: new Date('1995-04-18T00:00:00.000Z').toISOString(),
      placeOfBirth: input.placeOfBirth ?? 'Mumbai',
      currentAddress: input.currentAddress ?? 'Current Address',
      permanentAddress: input.permanentAddress ?? 'Permanent Address',
      isActive: true,
      deletedAt: null,
      createdAt: new Date('2026-01-01T00:00:00.000Z').toISOString(),
      updatedAt: new Date('2026-01-02T00:00:00.000Z').toISOString()
    };
  },
  async list() {
    return { data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 1 } };
  },
  async getById(id) {
    return {
      id,
      name: 'Alice',
      email: 'alice@example.com',
      primaryMobile: '9876543210',
      secondaryMobile: null,
      aadhaar: '123456789012',
      pan: 'ABCDE1234F',
      dateOfBirth: new Date('1995-04-18T00:00:00.000Z').toISOString(),
      placeOfBirth: 'Mumbai',
      currentAddress: 'Current Address',
      permanentAddress: 'Permanent Address',
      isActive: true,
      deletedAt: null,
      createdAt: new Date('2026-01-01T00:00:00.000Z').toISOString(),
      updatedAt: new Date('2026-01-01T00:00:00.000Z').toISOString()
    };
  },
  async delete(id) {
    return {
      id,
      name: 'Alice',
      email: 'alice@example.com',
      primaryMobile: '9876543210',
      secondaryMobile: null,
      aadhaar: '123456789012',
      pan: 'ABCDE1234F',
      dateOfBirth: new Date('1995-04-18T00:00:00.000Z').toISOString(),
      placeOfBirth: 'Mumbai',
      currentAddress: 'Current Address',
      permanentAddress: 'Permanent Address',
      isActive: false,
      deletedAt: new Date('2026-01-03T00:00:00.000Z').toISOString(),
      createdAt: new Date('2026-01-01T00:00:00.000Z').toISOString(),
      updatedAt: new Date('2026-01-03T00:00:00.000Z').toISOString()
    };
  }
};

describe('user routes', () => {
  it('creates a user and validates the response contract', async () => {
    const app = createApp(mockService);
    const response = await request(app).post('/api/users').send({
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

    expect(response.status).toBe(201);
    expect(response.body.data.email).toBe('alice@example.com');
  });
});