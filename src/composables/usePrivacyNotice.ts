import { readonly, ref } from 'vue'

// Module scope, not browser storage: dismissal lasts until the next page load by design.
const visible = ref(true)

export function usePrivacyNotice() {
  return {
    visible: readonly(visible),
    dismiss: () => {
      visible.value = false
    },
  }
}
