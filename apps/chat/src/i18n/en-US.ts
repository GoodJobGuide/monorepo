export default {
  // Connection
  'chat.connecting': 'Connecting...',
  'chat.connected': 'Connected',
  'chat.reconnecting': 'Reconnecting...',
  'chat.disconnected': 'Disconnected',

  // Header
  'chat.online': '{count} online',
  'chat.search': 'Search',
  'chat.pinned': 'Pinned',
  'chat.members': 'Members',

  // Messages
  'chat.noMessages': 'No messages yet. Say something!',
  'chat.loadingHistory': 'Loading history...',
  'chat.noMoreHistory': 'No more messages',
  'chat.unreadDivider': 'New messages below',
  'chat.newMessages': '↓ {count} new messages',
  'chat.messageDeleted': 'This message was deleted',
  'chat.system.joined': '{name} joined the channel',
  'chat.system.left': '{name} left the channel',

  // Time
  'chat.time.justNow': 'Just now',
  'chat.time.minutesAgo': '{count}m ago',
  'chat.time.hoursAgo': '{count}h ago',
  'chat.time.yesterday': 'Yesterday',

  // Input
  'chat.input.placeholder': 'Type a message...',
  'chat.input.send': 'Send',
  'chat.input.charLimit': '{count}/5000',
  'chat.input.replyTo': 'Replying to {name}',

  // Actions
  'chat.action.reply': 'Reply',
  'chat.action.copy': 'Copy',
  'chat.action.pin': 'Pin',
  'chat.action.unpin': 'Unpin',
  'chat.action.announce': 'Announce',
  'chat.action.unannounce': 'Remove announcement',
  'chat.action.delete': 'Delete',
  'chat.action.deleteConfirm': 'Delete this message?',

  // Identity
  'chat.identity.selectTitle': 'Choose your identity',
  'chat.identity.public': 'Public',
  'chat.identity.publicDesc': 'Post as yourself — your avatar and display name are visible to everyone',
  'chat.identity.anonymous': 'Anonymous',
  'chat.identity.anonymousDesc': 'Post with a randomly generated anonymous identity — no one can identify you',
  'chat.identity.switchTo': 'Switch to {mode}?',
  'chat.identity.switchWarning': 'New messages will be sent under your new identity. Past messages are unchanged.',
  'chat.identity.confirm': 'Switch',
  'chat.identity.cancel': 'Cancel',

  // Search
  'chat.search.placeholder': 'Search messages...',
  'chat.search.noResults': 'No messages found',
  'chat.search.loadMore': 'Load more',
  'chat.search.hint': 'Enter keywords to search chat history',

  // Pinned
  'chat.pinned.title': 'Pinned Messages',
  'chat.pinned.empty': 'No pinned messages',
  'chat.pinned.jumpTo': 'Jump to',
  'chat.pinned.remove': 'Unpin',

  // Announcement
  'chat.announcement.title': 'Announcement',
  'chat.announcement.viewOriginal': 'View original',

  // Voice
  'chat.voice.record': 'Hold to talk',
  'chat.voice.recording': 'Recording...',
  'chat.voice.release': 'Release to send',
  'chat.voice.cancel': 'Slide up to cancel',
  'chat.voice.tooShort': 'Recording too short',

  // Upload
  'chat.upload.uploading': 'Uploading...',
  'chat.upload.failed': 'Upload failed',
  'chat.upload.tooLarge': 'File size cannot exceed 20MB',
  'chat.upload.unsupportedType': 'Unsupported file type',

  // Typing
  'chat.typing.one': '{name} is typing...',
  'chat.typing.two': '{name1} and {name2} are typing...',
  'chat.typing.many': 'Several people are typing...',

  // Members
  'chat.members.title': 'Online Members',
  'chat.members.count': '{count} members online',

  // Media
  'chat.media.viewFull': 'View full image',
  'chat.media.download': 'Download',
  'chat.media.loadError': 'Failed to load image',

  // Errors
  'chat.error.sendFailed': 'Failed to send. Tap to retry.',
  'chat.error.connectionFailed': 'Connection failed',
  'chat.error.notMember': 'You are not a member of this circle',
  'chat.error.noChannel': 'Channel not found',
} as const
