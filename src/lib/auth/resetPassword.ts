/** JSON body for POST /auth/password-resets/confirm — token is not in the path. */
export function resetConfirmBody(
  token: string,
  password: string,
  passwordConfirmation: string,
) {
  return { token, password, passwordConfirmation }
}
