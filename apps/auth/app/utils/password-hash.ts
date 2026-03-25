export async function sha256Hex(input: string): Promise<string> {
  if (!import.meta.client || !globalThis.crypto?.subtle) {
    throw new Error('当前环境不支持密码摘要')
  }

  const digest = await globalThis.crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(input),
  )
  return Array.from(
    new Uint8Array(digest),
    byte => byte.toString(16).padStart(2, '0'),
  ).join('')
}

export async function buildPasswordAnonymousHash(password: string, salt: string): Promise<string> {
  return sha256Hex(`${password}${salt}`)
}
