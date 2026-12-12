import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";

const JWT_SECRET = process.env.JWT_SECRET;
// TextEncoder convert karta hai secret string ko byte array mein jo jose ko chahiye hota hai
const secretKey = new TextEncoder().encode(JWT_SECRET); 


export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// 3. JWT Token create karne ka function
export async function createToken(payload: { adminId: string; email: string; revision: string }) {
  if (!JWT_SECRET) throw new Error("JWT_SECRET is not set in .env.local");

  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d") // Token 7 din tak valid rahega
    .sign(secretKey);
}

export async function verifyToken(token: string) {
  if (!JWT_SECRET || !process.env.ADMIN_OWNER_ID) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
      requiredClaims: ["exp", "iat", "adminId", "email", "revision"],
    });
    if (payload.adminId !== process.env.ADMIN_OWNER_ID || typeof payload.revision !== "string" ||
        typeof payload.email !== "string" || !payload.email) return null;
    return payload;
  } catch {
    return null;
  }
}
