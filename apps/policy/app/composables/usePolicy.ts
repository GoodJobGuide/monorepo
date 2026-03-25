import { getLocaleContent } from '../utils/policy-center'

export function usePolicy() {
  const { locale } = useLocale()
  const content = computed(() => getLocaleContent(locale.value))
  return {
    documents: computed(() => content.value.documents),
    entryCards: computed(() => content.value.entryCards),
    ui: computed(() => content.value.ui),
    getDocumentBySlug: (slug: string) => computed(() => content.value.documents.find(d => d.slug === slug) ?? null),
  }
}
