import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/auth.service";
import { ILoginRequest, IUserCreate, AuthRequest } from "../types";

export class AuthController {
  static async register(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const userData: IUserCreate = req.body;
      const result = await AuthService.register(userData);

      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async login(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const loginData: ILoginRequest = req.body;
      const result = await AuthService.login(loginData);

      res.status(200).json({
        success: true,
        data: result,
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
      res.status(200).json({
        success: true,
        data: req.user,
      });
    } catch (error) {
      next(error);
    }
  }
}
