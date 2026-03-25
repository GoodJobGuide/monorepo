export interface SessionUserPayload {
  avatarUrl: string | null
  email: string
  id: string
  nickname: string
  username: string
}

export interface SessionPayload {
  createdAt: string
  expiresAt: string
  user: SessionUserPayload
}

export interface LoginBody {
  account: string
  password?: string | undefined
  passwordAnonymousHash: string
}

export interface RegisterBody {
  email: string
  nickname: string
  passwordAnonymousHash: string
  username: string
}

export interface ForgotPasswordBody {
  account: string
  email: string
  passwordAnonymousHash: string
}
