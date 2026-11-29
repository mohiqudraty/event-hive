import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import type { z } from "zod";
import { pool } from "../../config/db";
import config from "../../config/env";
import { AppError } from "../../utils/AppError";
import type { loginSchema, signupSchema } from "./auth.validation";

type TSignupInput = z.infer<typeof signupSchema>;
type TLoginInput = z.infer<typeof loginSchema>;

const SALT_ROUNDS = 10;

const userSignupIntoDB = async ({ name, email, password, role }: TSignupInput) => {
  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [
    email,
  ]);
  if (existing.rows.length > 0) {
    throw new AppError(409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, role],
  );

  return result.rows[0];
};

const userLoginIntoDB = async ({ email, password }: TLoginInput) => {
  const result = await pool.query(
    "SELECT id, name, email, password, role FROM users WHERE email = $1",
    [email],
  );
  const user = result.rows[0];

  const isValid = user ? await bcrypt.compare(password, user.password) : false;
  if (!isValid) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwt.sign({ id: user.id, role: user.role }, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>,
  });

  const { password: _password, ...safeUser } = user;
  return { token, user: safeUser };
};

export const authService = {
  userSignupIntoDB,
  userLoginIntoDB,
};