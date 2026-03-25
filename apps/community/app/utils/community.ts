export interface CommunityBootstrapBoard {
  id: string
  color: string | null
  description: string | null
  icon: string | null
  name: string
  slug: string
  sortOrder: number
  speakingMode: 'anonymous' | 'public'
}

export interface CommunityTaxonomyItem {
  code: string | null
  id: string
  level: string | null
  name: string
  parentId: string | null
  slug: string
  sortOrder: number
}

export interface CommunityBootstrapData {
  boards: CommunityBootstrapBoard[]
  features: {
    boardApplicationEnabled: boolean
    protectionModeDefault: boolean
  }
  industries: CommunityTaxonomyItem[]
  regions: CommunityTaxonomyItem[]
  siteName: string
  userPreferenceLimits: {
    industries: number
    regions: number
  }
}

export interface CommunityFeedItem {
  anonymousIdentityId: string | null
  author: {
    avatarUrl: string | null
    displayName: string
    isAnonymous: boolean
    userId: string | null
    username: string | null
  }
  board: CommunityBootstrapBoard
  commentCount: number
  coverUrl: string | null
  excerpt: string | null
  favoriteCount: number
  id: string
  industries: CommunityTaxonomyItem[]
  lastCommentAt: string | null
  metadata: Record<string, unknown> | null
  publishedAt: string | null
  reactionCount: number
  dislikeCount: number
  regions: CommunityTaxonomyItem[]
  tags: CommunityTaxonomyItem[]
  speakingMode: 'anonymous' | 'public'
  title: string
  trustScore: number
  trustStatus: 'unknown' | 'low' | 'medium' | 'high' | 'verified'
  viewCount: number
}

export interface PollOption {
  id: string
  text: string
  voteCount: number
  sortOrder: number
}

export interface PollData {
  id: string
  allowMultiple: boolean
  votingDeadline: string | null
  totalVotes: number
  isExpired: boolean
  options: PollOption[]
  votedOptionIds: string[]
}

export interface CommunityFeedResponse {
  items: CommunityFeedItem[]
  nextCursor?: string | null
}

export interface CommunityFeedQuery {
  board?: string
  circle?: string
  company?: string
  cursor?: string
  featured?: boolean
  industries?: string[]
  industry?: string
  limit?: number
  protection?: boolean
  region?: string
  regions?: string[]
  search?: string
  sort?: 'active' | 'hot' | 'latest'
  tag?: string
  time?: '1y' | '24h' | '30d' | '7d' | 'all'
}

export interface CommunityPostComment {
  anonymousIdentityId: string | null
  author: CommunityFeedItem['author']
  content: string
  createdAt: string
  dislikeCount: number
  id: string
  parentCommentId: string | null
  reactionCount: number
  speakingMode: 'anonymous' | 'public'
}

export interface CommunityPostCircle {
  channels: Array<{
    id: string
    name: string
    slug: string
  }>
  color: string | null
  description: string | null
  icon: string | null
  id: string
  memberCount: number
  name: string
  slug: string
}

export interface CommunityPostDetail extends CommunityFeedItem {
  circle: CommunityPostCircle | null
  comments: CommunityPostComment[]
  content: string
}

export type ActivityVisibility = 'followers' | 'private' | 'public'

export interface ActivityVisibilitySettings {
  commentFavorites: ActivityVisibility
  commentLikes: ActivityVisibility
  commentReplies: ActivityVisibility
  followCircles: ActivityVisibility
  followCompanies: ActivityVisibility
  followUsers: ActivityVisibility
  followers: ActivityVisibility
  following: ActivityVisibility
  postComments: ActivityVisibility
  postFavorites: ActivityVisibility
  postLikes: ActivityVisibility
}

export interface UserHomeSocialLinks {
  reddit: string | null
  twitter: string | null
  xiaohongshu: string | null
  youtube: string | null
}

export interface UserHomeProfile {
  activityVisibility: ActivityVisibilitySettings
  avatarUrl: string | null
  bio: string | null
  createdAt: string
  displayName: string
  id: string
  privacy: {
    allowFollow: boolean
    allowSearchEngineIndex: boolean
    profileVisible: boolean
    showPublicComments: boolean
    showPublicPosts: boolean
  }
  socialLinks: UserHomeSocialLinks
  stats: {
    favorites: number
    followers: number
    following: number
    likes: number
    publicComments: number
    publicPosts: number
  }
  username: string
  usernameChangeCount: number
  usernameLastChangeAt: string | null
}

export interface UserHomeCommentItem {
  author: {
    avatarUrl: string | null
    displayName: string
    isAnonymous: false
    username: string
  }
  content: string
  createdAt: string
  id: string
  post: {
    boardName: string
    boardSlug: string
    id: string
    title: string
  }
  speakingMode: 'public'
}

export interface UserHomeFollowUserItem {
  avatarUrl: string | null
  displayName: string
  followedAt: string
  id: string
  username: string
}

export type UserHomeTab = 'about' | 'circles' | 'comments' | 'favorites' | 'followers' | 'following' | 'footprint' | 'likes' | 'posts'

interface UserHomeListSection<T> {
  hidden: boolean
  items: T[]
  nextCursor: string | null
}

export interface UserHomeResponse {
  activeTab: UserHomeTab
  comments: UserHomeListSection<UserHomeCommentItem>
  favorites: UserHomeListSection<CommunityFeedItem>
  followed: boolean
  followers: UserHomeListSection<UserHomeFollowUserItem>
  following: UserHomeListSection<UserHomeFollowUserItem>
  footprint: UserHomeListSection<CommunityFeedItem>
  likes: UserHomeListSection<CommunityFeedItem>
  posts: UserHomeListSection<CommunityFeedItem>
  profile: UserHomeProfile
  robots: {
    noindex: boolean
  }
}

export interface UserPreferenceSettings {
  industrySlugs: string[]
  limits: {
    industries: number
    regions: number
  }
  preferredLanguageCode: string
  protectionModeEnabled: boolean
  regionSlugs: string[]
}

export interface UserSettingsPayload {
  account: {
    authCenterPath: string
    email: string
    username: string
  }
  emails: {
    interactionEmails: boolean
    systemEmails: boolean
    unsubscribeAll: boolean
    weeklyDigest: boolean
  }
  notifications: {
    circleUpdates: boolean
    commentLiked: boolean
    commentMe: boolean
    mentionMe: boolean
    postLiked: boolean
    replyMe: boolean
    systemNotifications: boolean
  }
  preferences: UserPreferenceSettings
  privacy: UserHomeProfile['privacy']
  profile: {
    avatarUrl: string | null
    bio: string | null
    displayName: string
  }
}

export interface DiscoveryTagItem {
  id: string
  name: string
  slug: string
  usageCount: number
}

export interface DiscoveryBoardListItem {
  color: string | null
  description: string | null
  id: string
  lastActiveAt: string | null
  name: string
  postCount: number
  slug: string
  speakingMode: 'anonymous' | 'public'
}

export interface DiscoveryIndustryListItem {
  circleCount: number
  companyCount: number
  description: string | null
  id: string
  lastActiveAt: string | null
  name: string
  parentId: string | null
  postCount: number
  slug: string
}

export interface DiscoveryRegionListItem {
  circleCount: number
  code: string | null
  companyCount: number
  id: string
  lastActiveAt: string | null
  level: string
  name: string
  parentId: string | null
  postCount: number
  slug: string
}

export interface DiscoveryCompanyListItem {
  id: string
  industryNames: string[]
  lastActiveAt: string | null
  logoUrl: string | null
  name: string
  postCount: number
  regionNames: string[]
  slug: string
  summary: string | null
}

export interface DiscoveryCircleListItem {
  icon: string | null
  id: string
  lastActiveAt: string | null
  name: string
  postCount: number
  regionNames: string[]
  slug: string
  summary: string | null
  weeklyActivity: number
  theme: {
    id: string
    name: string
    slug: string
  }
}

export interface DiscoveryBoardDetail {
  board: DiscoveryBoardListItem & {
    identityRule: string
  }
  tabs: {
    allPosts: CommunityFeedItem[]
    hotPosts: CommunityFeedItem[]
    latestPosts: CommunityFeedItem[]
  }
}

export interface DiscoveryIndustryDetail {
  industry: DiscoveryIndustryListItem & {
    profile: string
  }
  tabs: {
    allPosts: CommunityFeedItem[]
    circles: DiscoveryCircleListItem[]
    companies: DiscoveryCompanyListItem[]
    featuredPosts: CommunityFeedItem[]
    info: string
  }
}

export interface DiscoveryRegionDetail {
  region: DiscoveryRegionListItem & {
    profile: string
  }
  tabs: {
    allPosts: CommunityFeedItem[]
    circles: DiscoveryCircleListItem[]
    companies: DiscoveryCompanyListItem[]
    hotPosts: CommunityFeedItem[]
    info: string
  }
}

export interface DiscoveryCompanyDetail {
  company: DiscoveryCompanyListItem & {
    profile: string
  }
  tabs: {
    allPosts: CommunityFeedItem[]
    circles: DiscoveryCircleListItem[]
    discussions: CommunityFeedItem[]
    info: string
    interviewPosts: CommunityFeedItem[]
  }
}

export interface DiscoveryCircleDetail {
  circle: DiscoveryCircleListItem & {
    createdAt: string
  }
  tabs: {
    featuredPosts: CommunityFeedItem[]
    intro: string
    members: Array<{
      avatarUrl: string | null
      id: string
      joinedAt: string | null
      nickname: string
      role: 'admin' | 'member' | 'moderator' | 'owner'
      username: string
    }>
    posts: CommunityFeedItem[]
  }
}

export interface MyCircleItem {
  color: string | null
  icon: string | null
  id: string
  name: string
  role: string
  slug: string
}

export interface CircleThemeItem {
  icon: string | null
  id: string
  name: string
  slug: string
  sortOrder: number
}

export type CommunitySearchTab = 'all' | 'circles' | 'companies' | 'posts' | 'users'
export type CommunitySearchSort = 'hot' | 'latest' | 'relevance'
export type CommunitySearchTime = '1y' | '24h' | '30d' | '7d' | 'all'
export type CommunitySearchType = Exclude<CommunitySearchTab, 'all'>
export type CommunitySearchSuggestionType = CommunitySearchType | 'keyword'
export type CommunitySearchScopeType = 'board' | 'channel' | 'circle' | 'company' | 'industry' | 'region'

export interface CommunitySearchScope {
  href: string
  name: string
  slug: string
  type: CommunitySearchScopeType
}

export interface CommunitySearchPostResult extends CommunityFeedItem {
  coverUrl: string | null
  href: string
  type: 'posts'
}

export interface CommunitySearchEntityResult {
  description: string | null
  href: string
  id: string
  lastActiveAt: string | null
  metric: number
  name: string
  slug: string
  type: Exclude<CommunitySearchType, 'posts'>
}

export type CommunitySearchResultItem = CommunitySearchEntityResult | CommunitySearchPostResult

export interface CommunitySearchResponse {
  counts: Record<CommunitySearchType, number>
  items: CommunitySearchResultItem[]
  keyword: string
  nextCursor: string | null
  scope: CommunitySearchScope | null
  sections: Record<CommunitySearchType, CommunitySearchResultItem[]>
  sort: CommunitySearchSort
  tab: CommunitySearchTab
  time: CommunitySearchTime
}

export interface CommunitySearchSuggestItem {
  description: string | null
  href: string
  label: string
  type: CommunitySearchSuggestionType
  value: string
}

export interface CommunitySearchSuggestResponse {
  items: CommunitySearchSuggestItem[]
  keyword: string
  scope: CommunitySearchScope | null
}
