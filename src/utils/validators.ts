import { Types } from "mongoose";

export class Validators {
  static isValidEmail(email: string): boolean {
    const emailRegex = /^\S+@\S+\.\S+$/;
    return emailRegex.test(email);
  }

  static isValidPassword(password: string): boolean {
    return password.length >= 6;
  }

  static isValidDate(date: Date): boolean {
    return date instanceof Date && !isNaN(date.getTime());
  }

  static isValidObjectId(id: string): boolean {
    return Types.ObjectId.isValid(id);
  }

  static validateDateOfBirth(date: Date): boolean {
    return date < new Date();
  }

  static sanitizeUserInput(input: string): string {
    return input.trim().replace(/[<>]/g, "");
  }
}
