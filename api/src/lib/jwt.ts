import { SignJWT, jwtVerify } from 'jose'

const getSecret = () => new TextEncoder().encode(process.env.JWT_SECRET!)

export async function signToken(payload: { sub: string; role: string }): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('15d')
    .sign(getSecret())
}

export async function verifyToken(token: string): Promise<{ sub: string; role: string }> {
  const { payload } = await jwtVerify(token, getSecret())
  return payload as { sub: string; role: string }
}
