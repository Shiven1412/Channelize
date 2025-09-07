import bcrypt from 'bcrypt';

export async function hashPassword(plain) {
  const salt = await bcrypt.genSalt(12);
  return await bcrypt.hash(plain, salt);
}

export async function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}
