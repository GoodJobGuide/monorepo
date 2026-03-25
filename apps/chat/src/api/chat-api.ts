import type { ChannelIdentity, ChannelInfo, ChatMessage, UnreadChannel } from '@/types'

interface ChannelJoinData {
  channel: ChannelInfo
  identity: ChannelIdentity | null
  memberRole: string | null
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...options,
  })
  if (!res.ok) {
    const error = new Error(`HTTP ${res.status}: ${res.statusText}`) as Error & { status: number }
    error.status = res.status
    throw error
  }
  const json = await res.json() as { data: T }
  return json.data
}

export function createChatApi(gatewayUrl: string) {
  const base = `${gatewayUrl}/chat/api/v1`

  return {
    getCircleChannel(slug: string): Promise<ChannelJoinData> {
      return request<ChannelJoinData>(`${base}/circles/${encodeURIComponent(slug)}/channel`)
    },

    getMessages(channelId: string, params?: { before?: string, limit?: number }): Promise<ChatMessage[]> {
      const qs = new URLSearchParams()
      if (params?.before != null)
        qs.set('before', params.before)
      if (params?.limit != null)
        qs.set('limit', String(params.limit))
      const query = qs.toString()
      return request<ChatMessage[]>(`${base}/channels/${encodeURIComponent(channelId)}/messages${query ? `?${query}` : ''}`)
    },

    getPinnedMessages(channelId: string): Promise<ChatMessage[]> {
      return request<ChatMessage[]>(`${base}/channels/${encodeURIComponent(channelId)}/pinned`)
    },

    getAnnouncements(channelId: string): Promise<ChatMessage[]> {
      return request<ChatMessage[]>(`${base}/channels/${encodeURIComponent(channelId)}/announcements`)
    },

    searchMessages(channelId: string, params: { q: string, before?: string, limit?: number }): Promise<ChatMessage[]> {
      const qs = new URLSearchParams({ q: params.q })
      if (params.before != null)
        qs.set('before', params.before)
      if (params.limit != null)
        qs.set('limit', String(params.limit))
      return request<ChatMessage[]>(`${base}/channels/${encodeURIComponent(channelId)}/search?${qs.toString()}`)
    },

    getIdentity(channelId: string): Promise<ChannelIdentity | null> {
      return request<ChannelIdentity | null>(`${base}/channels/${encodeURIComponent(channelId)}/identity`)
    },

    createIdentity(channelId: string, mode: 'public' | 'anonymous'): Promise<ChannelIdentity> {
      return request<ChannelIdentity>(`${base}/channels/${encodeURIComponent(channelId)}/identity`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode }),
      })
    },

    switchIdentity(channelId: string, mode: 'public' | 'anonymous'): Promise<ChannelIdentity> {
      return request<ChannelIdentity>(`${base}/channels/${encodeURIComponent(channelId)}/identity/switch`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode }),
      })
    },

    getUnreadChannels(): Promise<UnreadChannel[]> {
      return request<UnreadChannel[]>(`${base}/me/unread-channels`)
    },
  }
}

export type ChatApi = ReturnType<typeof createChatApi>
