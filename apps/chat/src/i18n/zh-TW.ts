export default {
  // Connection
  'chat.connecting': '連線中...',
  'chat.connected': '已連線',
  'chat.reconnecting': '重新連線中...',
  'chat.disconnected': '連線已中斷',

  // Header
  'chat.online': '{count} 人上線',
  'chat.search': '搜尋',
  'chat.pinned': '釘選訊息',
  'chat.members': '成員',

  // Messages
  'chat.noMessages': '還沒有訊息，來說點什麼吧',
  'chat.loadingHistory': '載入歷史訊息中...',
  'chat.noMoreHistory': '已經是最早的訊息了',
  'chat.unreadDivider': '以下為未讀訊息',
  'chat.newMessages': '↓ {count} 則新訊息',
  'chat.messageDeleted': '此訊息已被刪除',
  'chat.system.joined': '{name} 加入了頻道',
  'chat.system.left': '{name} 離開了頻道',

  // Time
  'chat.time.justNow': '剛剛',
  'chat.time.minutesAgo': '{count} 分鐘前',
  'chat.time.hoursAgo': '{count} 小時前',
  'chat.time.yesterday': '昨天',

  // Input
  'chat.input.placeholder': '輸入訊息...',
  'chat.input.send': '傳送',
  'chat.input.charLimit': '{count}/5000',
  'chat.input.replyTo': '回覆 {name}',

  // Actions
  'chat.action.reply': '回覆',
  'chat.action.copy': '複製',
  'chat.action.pin': '釘選',
  'chat.action.unpin': '取消釘選',
  'chat.action.announce': '設為公告',
  'chat.action.unannounce': '取消公告',
  'chat.action.delete': '刪除',
  'chat.action.deleteConfirm': '確定要刪除這則訊息？',

  // Identity
  'chat.identity.selectTitle': '選擇你的身份',
  'chat.identity.public': '公開身份',
  'chat.identity.publicDesc': '以真實身份發言，其他成員可以看到你的大頭貼和暱稱',
  'chat.identity.anonymous': '匿名身份',
  'chat.identity.anonymousDesc': '以隨機產生的匿名身份發言，其他成員無法辨識你的身份',
  'chat.identity.switchTo': '切換至{mode}？',
  'chat.identity.switchWarning': '切換後新訊息將以新身份傳送，歷史訊息身份不變',
  'chat.identity.confirm': '確認切換',
  'chat.identity.cancel': '取消',

  // Search
  'chat.search.placeholder': '搜尋聊天記錄...',
  'chat.search.noResults': '找不到相關訊息',
  'chat.search.loadMore': '載入更多',
  'chat.search.hint': '輸入關鍵字搜尋聊天記錄',

  // Pinned
  'chat.pinned.title': '釘選訊息',
  'chat.pinned.empty': '目前沒有釘選訊息',
  'chat.pinned.jumpTo': '跳至訊息',
  'chat.pinned.remove': '取消釘選',

  // Announcement
  'chat.announcement.title': '公告',
  'chat.announcement.viewOriginal': '查看原文',

  // Voice
  'chat.voice.record': '按住說話',
  'chat.voice.recording': '錄音中...',
  'chat.voice.release': '放開傳送',
  'chat.voice.cancel': '上滑取消',
  'chat.voice.tooShort': '錄音時間太短',

  // Upload
  'chat.upload.uploading': '上傳中...',
  'chat.upload.failed': '上傳失敗',
  'chat.upload.tooLarge': '檔案大小不能超過 20MB',
  'chat.upload.unsupportedType': '不支援此檔案類型',

  // Typing
  'chat.typing.one': '{name} 正在輸入...',
  'chat.typing.two': '{name1} 和 {name2} 正在輸入...',
  'chat.typing.many': '多人正在輸入...',

  // Members
  'chat.members.title': '上線成員',
  'chat.members.count': '共 {count} 人上線',

  // Media
  'chat.media.viewFull': '查看完整圖片',
  'chat.media.download': '下載',
  'chat.media.loadError': '圖片載入失敗',

  // Errors
  'chat.error.sendFailed': '傳送失敗，點擊重試',
  'chat.error.connectionFailed': '連線失敗',
  'chat.error.notMember': '你不是此圈子的成員',
  'chat.error.noChannel': '頻道不存在',
} as const
