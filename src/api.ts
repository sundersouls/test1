const codes: Record<string, string> = {};
const users = [{ email: "mail@mail.com", password: "qwerty321" }];

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function login(email: string, password: string) {
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) throw new Error("Invalid email or password");
  const code = generateCode();
  codes[email] = code;
  console.log(`Mock OTP for ${email}: ${code}`);
  return { message: "Verification code sent" };
}

export async function verify(email: string, code: string) {
  if (codes[email] && codes[email] === code) {
    delete codes[email];
    return { message: "Login successful", token: "some-token" };
  }
  throw new Error("Invalid or expired code");
}
