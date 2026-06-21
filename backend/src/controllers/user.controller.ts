import type { Request, Response } from 'express';
import { createUserService, type UserService } from '../services/user.service.js';
import { userRepository } from '../repositories/user.repository.js';

const defaultService = createUserService(userRepository);

export const createUserController = (service: UserService = defaultService) => ({
  create: async (req: Request, res: Response) => {
    const user = await service.create(req.body);
    res.status(201).json({ data: user });
  },
  update: async (req: Request, res: Response) => {
    const user = await service.update(req.params.id, req.body);
    res.status(200).json({ data: user });
  },
  list: async (req: Request, res: Response) => {
    const users = await service.list(req.query);
    res.status(200).json(users);
  },
  getById: async (req: Request, res: Response) => {
    const user = await service.getById(req.params.id);
    res.status(200).json({ data: user });
  },
  remove: async (req: Request, res: Response) => {
    const user = await service.delete(req.params.id);
    res.status(200).json({ data: user });
  }
});