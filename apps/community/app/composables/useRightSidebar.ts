import type { CommunityPostCircle, MyCircleItem, UserHomeProfile } from '../utils/community'

interface RightSidebarCircleState {
  circle: CommunityPostCircle
  joined: boolean
}

export function useRightSidebarCircle() {
  const state = useState<RightSidebarCircleState | null>('right-sidebar-circle', () => null)
  const isPostDetail = useState<boolean>('right-sidebar-is-post-detail', () => false)

  function setCircle(circle: CommunityPostCircle, joined: boolean) {
    state.value = { circle, joined }
    isPostDetail.value = true
  }

  function setPostDetailNoCircle() {
    state.value = null
    isPostDetail.value = true
  }

  function updateJoined(joined: boolean) {
    if (state.value) {
      state.value = { ...state.value, joined }
    }
  }

  function clear() {
    state.value = null
    isPostDetail.value = false
  }

  return {
    clear,
    isPostDetail,
    setCircle,
    setPostDetailNoCircle,
    state,
    updateJoined,
  }
}

interface RightSidebarCirclesDiscoveryState {
  circles: MyCircleItem[]
  showCreateDialog: boolean
}

export function useRightSidebarCirclesDiscovery() {
  const state = useState<RightSidebarCirclesDiscoveryState | null>('right-sidebar-circles-discovery', () => null)

  function activate(circles: MyCircleItem[]) {
    state.value = { circles, showCreateDialog: false }
  }

  function updateCircles(circles: MyCircleItem[]) {
    if (state.value) {
      state.value = { ...state.value, circles }
    }
  }

  function openCreateDialog() {
    if (state.value) {
      state.value = { ...state.value, showCreateDialog: true }
    }
  }

  function closeCreateDialog() {
    if (state.value) {
      state.value = { ...state.value, showCreateDialog: false }
    }
  }

  function clear() {
    state.value = null
  }

  return {
    activate,
    clear,
    closeCreateDialog,
    openCreateDialog,
    state,
    updateCircles,
  }
}

interface RightSidebarUserProfileState {
  followed: boolean
  profile: UserHomeProfile
}

export function useRightSidebarUserProfile() {
  const state = useState<RightSidebarUserProfileState | null>('right-sidebar-user-profile', () => null)

  function setProfile(profile: UserHomeProfile, followed: boolean) {
    state.value = { followed, profile }
  }

  function updateFollowed(followed: boolean) {
    if (state.value) {
      state.value = { ...state.value, followed }
    }
  }

  function updateFollowerCount(count: number) {
    if (state.value) {
      state.value = {
        ...state.value,
        profile: {
          ...state.value.profile,
          stats: { ...state.value.profile.stats, followers: count },
        },
      }
    }
  }

  function clear() {
    state.value = null
  }

  return {
    clear,
    setProfile,
    state,
    updateFollowed,
    updateFollowerCount,
  }
}

export interface CircleDetailMember {
  avatarUrl: string | null
  nickname: string
  role: string
  username: string
}

interface RightSidebarCircleDetailState {
  intro: string | null
  members: CircleDetailMember[]
  name: string
  postCount: number
  slug: string
  summary: string | null
  weeklyActivity: number
}

export function useRightSidebarCircleDetail() {
  const state = useState<RightSidebarCircleDetailState | null>('right-sidebar-circle-detail', () => null)

  function activate(data: RightSidebarCircleDetailState) {
    state.value = data
  }

  function clear() {
    state.value = null
  }

  return { activate, clear, state }
}
