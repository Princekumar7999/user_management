import { Router } from 'express';
import { createUserController } from '../controllers/user.controller.js';
import type { UserService } from '../services/user.service.js';

export const createUserRouter = (service?: UserService) => {
  const router = Router();
  const controller = createUserController(service);

  router.post('/', controller.create);
  router.get('/', controller.list);
  router.get('/:id', controller.getById);
  router.put('/:id', controller.update);
  router.delete('/:id', controller.remove);

  return router;
};