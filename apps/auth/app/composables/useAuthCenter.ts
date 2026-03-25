import { storeToRefs } from 'pinia'
import { useAuthCenterStore } from '../stores/auth-center'

export function useAuthCenter() {
  const store = useAuthCenterStore()
  return {
    ...storeToRefs(store),
    ...store,
  }
}
