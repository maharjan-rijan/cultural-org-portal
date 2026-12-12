import { z } from "zod";
import { emailPattern, nepalMobile } from "../../utils/validators";

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, "Enter your email or mobile number")
    .refine(
      (v) => emailPattern.test(v) || nepalMobile.test(v),
      "Enter a valid email or Nepal mobile number",
    ),
  password: z.string().min(1, "Enter your password"),
  remember: z.boolean().optional(),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name"),
    email: z
      .string()
      .trim()
      .min(1, "Enter your email")
      .refine((v) => emailPattern.test(v), "Enter a valid email"),
    phone: z
      .string()
      .trim()
      .refine(
        (v) => nepalMobile.test(v),
        "Enter a valid Nepal mobile number (98XXXXXXXX)",
      ),
    password: z
      .string()
      .min(8, "Use at least 8 characters")
      .refine(
        (v) => /[A-Za-z]/.test(v) && /\d/.test(v),
        "Include at least one letter and one number",
      ),
    password_confirmation: z.string().min(1, "Confirm your password"),
    terms: z
      .boolean()
      .refine((v) => v === true, "You must accept the terms to continue"),
  })
  .refine((d) => d.password === d.password_confirmation, {
    path: ["password_confirmation"],
    message: "Passwords do not match",
  });

export const forgotSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email")
    .refine((v) => emailPattern.test(v), "Enter a valid email"),
});

export const resetSchema = z
  .object({
    password: z
      .string()
      .min(8, "Use at least 8 characters")
      .refine(
        (v) => /[A-Za-z]/.test(v) && /\d/.test(v),
        "Include at least one letter and one number",
      ),
    password_confirmation: z.string().min(1, "Confirm your password"),
  })
  .refine((d) => d.password === d.password_confirmation, {
    path: ["password_confirmation"],
    message: "Passwords do not match",
  });
