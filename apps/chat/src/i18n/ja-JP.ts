export default {
  // Connection
  'chat.connecting': '接続中...',
  'chat.connected': '接続済み',
  'chat.reconnecting': '再接続中...',
  'chat.disconnected': '切断されました',

  // Header
  'chat.online': '{count} 人がオンライン',
  'chat.search': '検索',
  'chat.pinned': 'ピン留め',
  'chat.members': 'メンバー',

  // Messages
  'chat.noMessages': 'まだメッセージはありません。話しかけてみましょう',
  'chat.loadingHistory': '過去のメッセージを読み込んでいます...',
  'chat.noMoreHistory': 'これ以上のメッセージはありません',
  'chat.unreadDivider': '以下は未読メッセージです',
  'chat.newMessages': '↓ 新着メッセージ {count} 件',
  'chat.messageDeleted': 'このメッセージは削除されました',
  'chat.system.joined': '{name} さんがチャンネルに参加しました',
  'chat.system.left': '{name} さんがチャンネルを退出しました',

  // Time
  'chat.time.justNow': 'たった今',
  'chat.time.minutesAgo': '{count} 分前',
  'chat.time.hoursAgo': '{count} 時間前',
  'chat.time.yesterday': '昨日',

  // Input
  'chat.input.placeholder': 'メッセージを入力...',
  'chat.input.send': '送信',
  'chat.input.charLimit': '{count}/5000',
  'chat.input.replyTo': '{name} さんへ返信',

  // Actions
  'chat.action.reply': '返信',
  'chat.action.copy': 'コピー',
  'chat.action.pin': 'ピン留め',
  'chat.action.unpin': 'ピン留めを解除',
  'chat.action.announce': 'お知らせに設定',
  'chat.action.unannounce': 'お知らせを解除',
  'chat.action.delete': '削除',
  'chat.action.deleteConfirm': 'このメッセージを削除しますか？',

  // Identity
  'chat.identity.selectTitle': 'IDを選択してください',
  'chat.identity.public': '公開ID',
  'chat.identity.publicDesc': '本来のIDで発言します。他のメンバーにはアバターと表示名が表示されます',
  'chat.identity.anonymous': '匿名ID',
  'chat.identity.anonymousDesc': 'ランダムに生成された匿名IDで発言します。他のメンバーにはあなたの身元がわかりません',
  'chat.identity.switchTo': '{mode}に切り替えますか？',
  'chat.identity.switchWarning': '切り替え後の新しいメッセージは新しいIDで送信されます。過去のメッセージのIDは変わりません',
  'chat.identity.confirm': '切り替える',
  'chat.identity.cancel': 'キャンセル',

  // Search
  'chat.search.placeholder': 'チャット履歴を検索...',
  'chat.search.noResults': '該当するメッセージが見つかりませんでした',
  'chat.search.loadMore': 'もっと読み込む',
  'chat.search.hint': 'キーワードを入力してチャット履歴を検索',

  // Pinned
  'chat.pinned.title': 'ピン留めメッセージ',
  'chat.pinned.empty': 'ピン留めされたメッセージはありません',
  'chat.pinned.jumpTo': 'ジャンプ',
  'chat.pinned.remove': 'ピン留めを解除',

  // Announcement
  'chat.announcement.title': 'お知らせ',
  'chat.announcement.viewOriginal': '元のメッセージを見る',

  // Voice
  'chat.voice.record': '押して話す',
  'chat.voice.recording': '録音中...',
  'chat.voice.release': '離して送信',
  'chat.voice.cancel': '上にスライドしてキャンセル',
  'chat.voice.tooShort': '録音時間が短すぎます',

  // Upload
  'chat.upload.uploading': 'アップロード中...',
  'chat.upload.failed': 'アップロードに失敗しました',
  'chat.upload.tooLarge': 'ファイルサイズは 20MB 以内にしてください',
  'chat.upload.unsupportedType': 'このファイル形式には対応していません',

  // Typing
  'chat.typing.one': '{name} さんが入力中...',
  'chat.typing.two': '{name1} さんと {name2} さんが入力中...',
  'chat.typing.many': '複数の人が入力中...',

  // Members
  'chat.members.title': 'オンラインメンバー',
  'chat.members.count': '{count} 人がオンライン',

  // Media
  'chat.media.viewFull': '画像を全画面で表示',
  'chat.media.download': 'ダウンロード',
  'chat.media.loadError': '画像の読み込みに失敗しました',

  // Errors
  'chat.error.sendFailed': '送信に失敗しました。タップして再試行',
  'chat.error.connectionFailed': '接続に失敗しました',
  'chat.error.notMember': 'このサークルのメンバーではありません',
  'chat.error.noChannel': 'チャンネルが見つかりません',
} as const
