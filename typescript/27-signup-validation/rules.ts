/** Username and password rules. Each check returns a list of messages for the user (empty = fine). */

const USERNAME_MIN = 3;
const USERNAME_MAX = 20;
const PASSWORD_MIN = 10;

export function usernameProblems(username: string): string[] {
  const problems: string[] = [];
  if (username.length < USERNAME_MIN || username.length > USERNAME_MAX) {
    problems.push(`Username must be ${USERNAME_MIN}-${USERNAME_MAX} characters long.`);
  }
  if (/[^A-Za-z0-9_]/.test(username)) {
    problems.push('Username can only use letters, digits and _.');
  }
  if (username && !/^[A-Za-z]/.test(username)) {
    problems.push('Username must start with a letter.');
  }
  return problems;
}

export function passwordProblems(password: string, username: string): string[] {
  const problems: string[] = [];
  if (password.length < PASSWORD_MIN) {
    problems.push(`Password must be at least ${PASSWORD_MIN} characters.`);
  }
  if (!/[0-9]/.test(password)) {
    problems.push('Password needs at least one digit.');
  }
  if (!/[A-Za-z]/.test(password)) {
    problems.push('Password needs at least one letter.');
  }
  if (username && password.toLowerCase().includes(username.toLowerCase())) {
    problems.push("Password can't contain your username.");
  }
  return problems;
}
