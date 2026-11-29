import { pool } from "../../config/db";
import config from "../../config/env";
import type { UserRole } from "../../types/express";
import { AppError } from "../../utils/AppError";
import bcrypt from "bcrypt"
import jwt, { type SignOptions } from "jsonwebtoken"

interface SignupInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

interface LoginInput {
  email: string;
  password: string;
}

const userSignupIntoDB = async ({
  name,
  email,
  password,
  role,
}: SignupInput) => {
  // 1. Check if email already exists -> 409
  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [
    email,
  ]);
  if (existing.rows.length > 0) {
    throw new AppError(409, "Email already registered");
  }

  // 2. Hash password (salt rounds between 8 and 12)
  const hashedPassword = await bcrypt.hash(password, 10);

  // 3. Insert user (never return password)
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, role],
  );

  return result.rows[0];
};

const userLoginIntoDB = async ({ email, password }: LoginInput) => {
  // 1. Find user by email
  const result = await pool.query(
    "SELECT id, name, email, password, role FROM users WHERE email = $1",
    [email],
  );
  const user = result.rows[0];

  // 2. Same 401 message for wrong email OR wrong password
  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError(401, "Invalid email or password");
  }

  // 3. Sign JWT with { id, role }
  const token = jwt.sign({ id: user.id, role: user.role }, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>,
  });

  // 4. Return exact login response shape (no password, no timestamps)
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};



export const authService = {
  userSignupIntoDB,
  userLoginIntoDB,
};