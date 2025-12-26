import { Response, NextFunction } from "express";
import { UserService } from "../services/user.service";
import { AuthRequest, UserStatus } from "../types";

export class UserController {
  static async getUserById(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { id } = req.params;
      const { userId, role } = req.user!;

      const user = await UserService.getUserById(id, userId, role);

      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getUsers(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { role } = req.user!;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const users = await UserService.getUsers(page, limit, role);

      res.status(200).json({
        success: true,
        data: users,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateUserStatus(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const { userId, role } = req.user!;

      if (!Object.values(UserStatus).includes(status)) {
        res.status(400).json({
          success: false,
          message: "Invalid status value",
        });
        return;
      }

      const user = await UserService.updateUserStatus(id, status, userId, role);

      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateUser(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { id } = req.params;
      const updateData = req.body;
      const { userId, role } = req.user!;

      const user = await UserService.updateUser(id, updateData, userId, role);

      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getProfile(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { userId, role } = req.user!;
      const user = await UserService.getUserById(userId, userId, role);

      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }
}
