import UserModel, { IUserDocument } from "../models/user.model";
import {
  IUserResponse,
  IUserUpdate,
  UserRole,
  UserStatus,
  IPaginatedResponse,
} from "../types";
import {
  ApiError,
  ForbiddenError,
  NotFoundError,
} from "../utils/apiError";
import { Validators } from "../utils/validators";

export class UserService {
  static async getUserById(
    userId: string,
    requesterId: string,
    requesterRole: UserRole
  ): Promise<IUserResponse> {
    if (!Validators.isValidObjectId(userId)) {
      throw new ApiError(400, "Invalid user ID");
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    // Проверка прав доступа
    if (
      requesterRole !== UserRole.ADMIN &&
      user._id.toString() !== requesterId
    ) {
      throw new ForbiddenError("You can only view your own profile");
    }

    return this.mapUserToResponse(user);
  }

  static async getUsers(
    page: number = 1,
    limit: number = 10,
    requesterRole: UserRole
  ): Promise<IPaginatedResponse<IUserResponse>> {
    // Только админ может получать список пользователей
    if (requesterRole !== UserRole.ADMIN) {
      throw new ForbiddenError("Only admin can view user list");
    }

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      UserModel.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
      UserModel.countDocuments(),
    ]);

    return {
      data: users.map((user) => this.mapUserToResponse(user)),
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  static async updateUserStatus(
    userId: string,
    status: UserStatus,
    requesterId: string,
    requesterRole: UserRole
  ): Promise<IUserResponse> {
    if (!Validators.isValidObjectId(userId)) {
      throw new ApiError(400, "Invalid user ID");
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    // Проверка прав доступа
    if (
      requesterRole !== UserRole.ADMIN &&
      user._id.toString() !== requesterId
    ) {
      throw new ForbiddenError("You can only block/unblock your own account");
    }

    // Админ не может блокировать сам себя
    if (
      requesterRole === UserRole.ADMIN &&
      user._id.toString() === requesterId &&
      status === UserStatus.BLOCKED
    ) {
      throw new ForbiddenError("Admin cannot block themselves");
    }

    user.status = status;
    await user.save();

    return this.mapUserToResponse(user);
  }

  static async updateUser(
    userId: string,
    updateData: IUserUpdate,
    requesterId: string,
    requesterRole: UserRole
  ): Promise<IUserResponse> {
    if (!Validators.isValidObjectId(userId)) {
      throw new ApiError(400, "Invalid user ID");
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    // Проверка прав доступа
    if (
      requesterRole !== UserRole.ADMIN &&
      user._id.toString() !== requesterId
    ) {
      throw new ForbiddenError("You can only update your own profile");
    }

    // Обновление полей
    if (updateData.fullName) {
      user.fullName = Validators.sanitizeUserInput(updateData.fullName);
    }

    if (updateData.dateOfBirth) {
      if (
        !Validators.isValidDate(updateData.dateOfBirth) ||
        !Validators.validateDateOfBirth(updateData.dateOfBirth)
      ) {
        throw new ApiError(400, "Invalid date of birth");
      }
      user.dateOfBirth = updateData.dateOfBirth;
    }

    await user.save();
    return this.mapUserToResponse(user);
  }

  private static mapUserToResponse(user: IUserDocument): IUserResponse {
    return {
      id: user._id.toString(),
      fullName: user.fullName,
      dateOfBirth: user.dateOfBirth,
      email: user.email,
      role: user.role as UserRole,
      status: user.status as UserStatus,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
