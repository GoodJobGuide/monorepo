export interface ChatMessage {
  id: string
  channelId: string
  identityId: string
  type: 'text' | 'image' | 'file' | 'voice' | 'system'
  content: string | null
  replyToId: string | null
  metadata: Record<string, unknown> | null
  isPinned: boolean
  isAnnouncement: boolean
  createdAt: string
  identityMode: 'public' | 'anonymous'
  anonymousName: string | null
  anonymousSeed: string | null
  userId: string | null
  username: string | null
  nickname: string | null
  avatar: string | null
}

/**
 * Raw message shape from the server (DB returns `avatarUrl`, not `avatar`).
 * Used to normalize incoming messages from socket events and REST API.
 */
export type RawServerMessage = Omit<ChatMessage, 'avatar'> & {
  avatarUrl?: string | null
  avatar?: string | null
  nickname?: string | null
}

export function normalizeMessage(raw: RawServerMessage): ChatMessage {
  const { avatarUrl, ...rest } = raw
  return {
    ...rest,
    nickname: rest.nickname ?? null,
    avatar: avatarUrl ?? rest.avatar ?? null,
  }
}

export interface ChannelIdentity {
  id: string
  channelId: string
  mode: 'public' | 'anonymous'
  isActive: boolean
  anonymousName: string | null
  anonymousSeed: string | null
}

export interface ChannelInfo {
  channelId: string
  channelName: string
  channelSlug: string
  circleId: string
  circleName: string
  circleSlug: string
  circleIcon: string | null
  circleColor: string | null
}

export interface UnreadChannel {
  channelId: string
  circleName: string
  circleSlug: string
  circleIcon: string | null
  circleColor: string | null
  unreadCount: number
  lastMessage: {
    content: string | null
    type: string
    identityName: string | null
  } | null
  lastMessageAt: string | null
}

export interface ImageMetadata {
  url: string
  width: number
  height: number
  thumbnailUrl?: string
  mimeType: string
}

export interface FileMetadata {
  url: string
  filename: string
  size: number
  mimeType: string
}

export interface VoiceMetadata {
  url: string
  duration: number
  waveform: number[]
  mimeType: string
}

export interface MentionItem {
  identityId: string
  name: string
  offset: number
  length: number
}
