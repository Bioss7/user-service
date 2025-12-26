import { Router } from "express";
import { UserController } from "../controllers/user.controller";
import { authenticate, authorize } from "../middleware/auth.middleware";
import { UserRole } from "../types";

const router = Router();

// Все роуты требуют аутентификации
router.use(authenticate);

// Получить профиль текущего пользователя
router.get("/profile", UserController.getProfile);

// Получить пользователя по ID
router.get("/:id", UserController.getUserById);

// Получить список пользователей (только для админа)
router.get("/", authorize(UserRole.ADMIN), UserController.getUsers);

// Обновить пользователя
router.put("/:id", UserController.updateUser);

// Изменить статус пользователя
router.patch("/:id/status", UserController.updateUserStatus);

export default router;
