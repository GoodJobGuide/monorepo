export default {
  // Connection
  'chat.connecting': '连接中...',
  'chat.connected': '已连接',
  'chat.reconnecting': '重新连接中...',
  'chat.disconnected': '已断开连接',

  // Header
  'chat.online': '{count} 人在线',
  'chat.search': '搜索',
  'chat.pinned': '置顶消息',
  'chat.members': '成员',

  // Messages
  'chat.noMessages': '还没有消息，说点什么吧',
  'chat.loadingHistory': '加载历史消息...',
  'chat.noMoreHistory': '没有更多消息了',
  'chat.unreadDivider': '以下是未读消息',
  'chat.newMessages': '↓ {count} 条新消息',
  'chat.messageDeleted': '此消息已被删除',
  'chat.system.joined': '{name} 加入了频道',
  'chat.system.left': '{name} 离开了频道',

  // Time
  'chat.time.justNow': '刚刚',
  'chat.time.minutesAgo': '{count} 分钟前',
  'chat.time.hoursAgo': '{count} 小时前',
  'chat.time.yesterday': '昨天',

  // Input
  'chat.input.placeholder': '输入消息...',
  'chat.input.send': '发送',
  'chat.input.charLimit': '{count}/5000',
  'chat.input.replyTo': '回复 {name}',

  // Actions
  'chat.action.reply': '回复',
  'chat.action.copy': '复制',
  'chat.action.pin': '置顶',
  'chat.action.unpin': '取消置顶',
  'chat.action.announce': '设为公告',
  'chat.action.unannounce': '取消公告',
  'chat.action.delete': '删除',
  'chat.action.deleteConfirm': '确定删除这条消息？',

  // Identity
  'chat.identity.selectTitle': '选择你的身份',
  'chat.identity.public': '公开身份',
  'chat.identity.publicDesc': '使用真实身份发言，其他成员可以看到你的头像和昵称',
  'chat.identity.anonymous': '匿名身份',
  'chat.identity.anonymousDesc': '使用随机生成的匿名身份发言，其他成员无法识别你',
  'chat.identity.switchTo': '切换到{mode}？',
  'chat.identity.switchWarning': '切换后新消息将以新身份发送，历史消息身份不变',
  'chat.identity.confirm': '确认切换',
  'chat.identity.cancel': '取消',

  // Search
  'chat.search.placeholder': '搜索聊天记录...',
  'chat.search.noResults': '未找到相关消息',
  'chat.search.loadMore': '加载更多',
  'chat.search.hint': '输入关键词搜索聊天记录',

  // Pinned
  'chat.pinned.title': '置顶消息',
  'chat.pinned.empty': '暂无置顶消息',
  'chat.pinned.jumpTo': '跳转',
  'chat.pinned.remove': '取消置顶',

  // Announcement
  'chat.announcement.title': '公告',
  'chat.announcement.viewOriginal': '查看原文',

  // Voice
  'chat.voice.record': '按住说话',
  'chat.voice.recording': '录音中...',
  'chat.voice.release': '松开发送',
  'chat.voice.cancel': '上滑取消',
  'chat.voice.tooShort': '录音时间太短',

  // Upload
  'chat.upload.uploading': '上传中...',
  'chat.upload.failed': '上传失败',
  'chat.upload.tooLarge': '文件大小不能超过 20MB',
  'chat.upload.unsupportedType': '不支持的文件类型',

  // Typing
  'chat.typing.one': '{name} 正在输入...',
  'chat.typing.two': '{name1} 和 {name2} 正在输入...',
  'chat.typing.many': '多人正在输入...',

  // Members
  'chat.members.title': '在线成员',
  'chat.members.count': '共 {count} 人在线',

  // Media
  'chat.media.viewFull': '查看完整图片',
  'chat.media.download': '下载',
  'chat.media.loadError': '图片加载失败',

  // Errors
  'chat.error.sendFailed': '发送失败，点击重试',
  'chat.error.connectionFailed': '连接失败',
  'chat.error.notMember': '你不是该圈子的成员',
  'chat.error.noChannel': '频道不存在',
} as const
