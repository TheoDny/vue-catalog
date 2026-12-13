import { useIntervalFn } from '@vueuse/core'
import { computed, ref, toValue, watch, type ComputedRef, type MaybeRefOrGetter } from 'vue'
import {
  formatReservation,
  remainingReservationSeconds,
  reservationDeadlineMs,
} from '@/lib/checkout/reservationClock'

const TICK_MS = 1000

/**
 * Live HH:MM:SS remaining for a PREORDER reservation.
 * Ticks locally from `expiresAt` (or from seconds left at first paint).
 */
export function useReservationClock(
  expiresAt: MaybeRefOrGetter<unknown>,
  secondsLeft: MaybeRefOrGetter<number>,
): { seconds: ComputedRef<number>; label: ComputedRef<string> } {
  const nowMs = ref(Date.now())
  const capturedAtMs = ref(Date.now())

  watch(
    () => [toValue(expiresAt), toValue(secondsLeft)] as const,
    () => {
      capturedAtMs.value = Date.now()
    },
  )

  useIntervalFn(() => {
    nowMs.value = Date.now()
  }, TICK_MS)

  const seconds = computed(() =>
    remainingReservationSeconds(
      reservationDeadlineMs(toValue(expiresAt), toValue(secondsLeft), capturedAtMs.value),
      nowMs.value,
    ),
  )

  const label = computed(() => formatReservation(seconds.value))

  return { seconds, label }
}
