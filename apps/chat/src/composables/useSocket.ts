import type { Socket } from 'socket.io-client'
import { io } from 'socket.io-client'
import { onUnmounted, ref, shallowRef } from 'vue'

const RE_TRAILING_SLASHES = /\/+$/

export function useSocket(chatUrl: string) {
  const socket = shallowRef<Socket | null>(null)
  const connected = ref(false)

  function connect() {
    if (socket.value?.connected)
      return

    const url = `${chatUrl.replace(RE_TRAILING_SLASHES, '')}/chat`
    const instance = io(url, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 30000,
      reconnectionAttempts: Infinity,
    })

    instance.on('connect', () => {
      connected.value = true
    })

    instance.on('disconnect', () => {
      connected.value = false
    })

    socket.value = instance
  }

  function disconnect() {
    socket.value?.disconnect()
    socket.value = null
    connected.value = false
  }

  function on(event: string, handler: (...args: unknown[]) => void) {
    socket.value?.on(event, handler)
  }

  function off(event: string, handler: (...args: unknown[]) => void) {
    socket.value?.off(event, handler)
  }

  function joinChannel(circleSlug: string) {
    socket.value?.emit('join_channel', { circleSlug })
  }

  function leaveChannel(channelId: string) {
    socket.value?.emit('leave_channel', { channelId })
  }

  function sendMessage(payload: {
    channelId: string
    type: string
    content?: string
    replyToId?: string
    metadata?: Record<string, unknown>
  }) {
    socket.value?.emit('send_message', payload)
  }

  function deleteMessage(payload: { messageId: string, channelId: string, circleId: string }) {
    socket.value?.emit('delete_message', payload)
  }

  function pinMessage(payload: { messageId: string, channelId: string, circleId: string, pinned: boolean }) {
    socket.value?.emit('pin_message', payload)
  }

  function announceMessage(payload: { messageId: string, channelId: string, circleId: string, isAnnouncement: boolean }) {
    socket.value?.emit('announce_message', payload)
  }

  function readAck(channelId: string, messageId: string) {
    socket.value?.emit('read_ack', { channelId, messageId })
  }

  function typing(channelId: string) {
    socket.value?.emit('typing', { channelId })
  }

  onUnmounted(() => {
    disconnect()
  })

  return {
    socket,
    connected,
    connect,
    disconnect,
    on,
    off,
    joinChannel,
    leaveChannel,
    sendMessage,
    deleteMessage,
    pinMessage,
    announceMessage,
    readAck,
    typing,
  }
}
