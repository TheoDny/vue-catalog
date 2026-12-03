import { z } from 'zod'
import { emailField } from '@/schemas/email'

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Enter your password'),
})

export const registerSchema = z
  .object({
    email: emailField,
    firstName: z.string().trim().min(1, 'Enter your first name'),
    lastName: z.string().trim().min(1, 'Enter your last name'),
    password: z.string().min(8, 'Use at least 8 characters'),
    passwordConfirmation: z.string().min(1, 'Confirm your password'),
  })
  .refine((value) => value.password === value.passwordConfirmation, {
    message: 'Passwords do not match',
    path: ['passwordConfirmation'],
  })

export const forgotPasswordSchema = z.object({
  email: emailField,
})

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'Use at least 8 characters'),
    passwordConfirmation: z.string().min(1, 'Confirm your password'),
  })
  .refine((value) => value.password === value.passwordConfirmation, {
    message: 'Passwords do not match',
    path: ['passwordConfirmation'],
  })

export const invitationSchema = registerSchema

export function loginPayload(email: string, password: string, guestCart: { productId: string; quantity: number }[]) {
  return { email, password, guestCart: guestCart.length ? guestCart : undefined }
}
