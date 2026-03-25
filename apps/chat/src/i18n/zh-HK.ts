export default {
  // Connection
  'chat.connecting': '連接中...',
  'chat.connected': '已連接',
  'chat.reconnecting': '重新連接中...',
  'chat.disconnected': '已斷開連接',

  // Header
  'chat.online': '{count} 人在線',
  'chat.search': '搜尋',
  'chat.pinned': '置頂訊息',
  'chat.members': '成員',

  // Messages
  'chat.noMessages': '暫時沒有訊息，說點甚麼吧',
  'chat.loadingHistory': '載入歷史訊息...',
  'chat.noMoreHistory': '沒有更多訊息了',
  'chat.unreadDivider': '以下為未讀訊息',
  'chat.newMessages': '↓ {count} 條新訊息',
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
  'chat.input.send': '發送',
  'chat.input.charLimit': '{count}/5000',
  'chat.input.replyTo': '回覆 {name}',

  // Actions
  'chat.action.reply': '回覆',
  'chat.action.copy': '複製',
  'chat.action.pin': '置頂',
  'chat.action.unpin': '取消置頂',
  'chat.action.announce': '設為公告',
  'chat.action.unannounce': '取消公告',
  'chat.action.delete': '刪除',
  'chat.action.deleteConfirm': '確定刪除這條訊息？',

  // Identity
  'chat.identity.selectTitle': '選擇你的身份',
  'chat.identity.public': '公開身份',
  'chat.identity.publicDesc': '以真實身份發言，其他成員可以看到你的頭像和暱稱',
  'chat.identity.anonymous': '匿名身份',
  'chat.identity.anonymousDesc': '以隨機生成的匿名身份發言，其他成員無法識別你',
  'chat.identity.switchTo': '切換到{mode}？',
  'chat.identity.switchWarning': '切換後新訊息將以新身份發送，歷史訊息身份不變',
  'chat.identity.confirm': '確認切換',
  'chat.identity.cancel': '取消',

  // Search
  'chat.search.placeholder': '搜尋聊天記錄...',
  'chat.search.noResults': '找不到相關訊息',
  'chat.search.loadMore': '載入更多',
  'chat.search.hint': '輸入關鍵詞搜尋聊天記錄',

  // Pinned
  'chat.pinned.title': '置頂訊息',
  'chat.pinned.empty': '暫無置頂訊息',
  'chat.pinned.jumpTo': '跳轉',
  'chat.pinned.remove': '取消置頂',

  // Announcement
  'chat.announcement.title': '公告',
  'chat.announcement.viewOriginal': '查看原文',

  // Voice
  'chat.voice.record': '按住說話',
  'chat.voice.recording': '錄音中...',
  'chat.voice.release': '放開發送',
  'chat.voice.cancel': '上滑取消',
  'chat.voice.tooShort': '錄音時間太短',

  // Upload
  'chat.upload.uploading': '上傳中...',
  'chat.upload.failed': '上傳失敗',
  'chat.upload.tooLarge': '檔案大小不能超過 20MB',
  'chat.upload.unsupportedType': '不支援的檔案類型',

  // Typing
  'chat.typing.one': '{name} 正在輸入...',
  'chat.typing.two': '{name1} 和 {name2} 正在輸入...',
  'chat.typing.many': '多人正在輸入...',

  // Members
  'chat.members.title': '在線成員',
  'chat.members.count': '共 {count} 人在線',

  // Media
  'chat.media.viewFull': '查看完整圖片',
  'chat.media.download': '下載',
  'chat.media.loadError': '圖片載入失敗',

  // Errors
  'chat.error.sendFailed': '發送失敗，點擊重試',
  'chat.error.connectionFailed': '連接失敗',
  'chat.error.notMember': '你不是該圈子的成員',
  'chat.error.noChannel': '頻道不存在',
} as const
