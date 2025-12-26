import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import UserModel from "../models/user.model";
import {
  IUserCreate,
  ILoginRequest,
  IAuthResponse,
  IJWTPayload,
  UserRole,
  UserStatus,
} from "../types";
import { ApiError, ConflictError, UnauthorizedError } from "../utils/apiError";
import { Validators } from "../utils/validators";

export class AuthService {
  static async register(userData: IUserCreate): Promise<IAuthResponse> {
    const {
      email,
      password,
      fullName,
      dateOfBirth,
      role = UserRole.USER,
    } = userData;

    // Валидация
    if (!Validators.isValidEmail(email)) {
      throw new ApiError(400, "Invalid email format");
    }

    if (!Validators.isValidPassword(password)) {
      throw new ApiError(400, "Password must be at least 6 characters");
    }

    const dateOfBirthObj = new Date(dateOfBirth);

    if (
      !Validators.isValidDate(dateOfBirthObj) ||
      !Validators.validateDateOfBirth(dateOfBirthObj)
    ) {
      throw new ApiError(400, "Invalid date of birth");
    }

    // Проверка существования пользователя
    const existingUser = await UserModel.findOne({ email }).select("+password");
    if (existingUser) {
      throw new ConflictError("User with this email already exists");
    }

    // Хеширование пароля
    const hashedPassword = await bcrypt.hash(password, 10);

    // Создание пользователя
    const user = await UserModel.create({
      fullName: Validators.sanitizeUserInput(fullName),
      dateOfBirth,
      email: email.toLowerCase(),
      password: hashedPassword,
      role,
      status: UserStatus.ACTIVE,
    });

    // Генерация токена
    const token = this.generateToken(
      user._id.toString(),
      user.email,
      user.role
    );

    return {
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        status: user.status,
      },
    };
  }

  static async login(loginData: ILoginRequest): Promise<IAuthResponse> {
    const { email, password } = loginData;

    // Поиск пользователя
    const user = await UserModel.findOne({ email }).select("+password");

    if (!user) {
      throw new UnauthorizedError("Invalid credentials");
    }

    // Проверка статуса
    if (user.status === UserStatus.BLOCKED) {
      throw new UnauthorizedError("Account is blocked");
    }

    // Проверка пароля
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError("Invalid credentials");
    }

    // Генерация токена
    const token = this.generateToken(
      user._id.toString(),
      user.email,
      user.role
    );

    return {
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        status: user.status,
      },
    };
  }

  private static generateToken(
    userId: string,
    email: string,
    role: UserRole
  ): string {
    const payload: IJWTPayload = {
      userId,
      email,
      role,
    };

    const secret = process.env.JWT_SECRET;
    const expiresIn = process.env.JWT_EXPIRE || "7d";

    // Добавьте проверку на наличие секрета
    if (!secret) {
      throw new Error("JWT_SECRET is not defined in environment variables");
    }

    // Явно указываем тип для options
    return jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions);
  }

  static verifyToken(token: string): IJWTPayload {
    try {
      const secret = process.env.JWT_SECRET || "your-secret-key";
      return jwt.verify(token, secret) as IJWTPayload;
    } catch (error) {
      throw new UnauthorizedError("Invalid token");
    }
  }
}
