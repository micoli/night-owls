import { useI18n } from '../i18n/language'
import { FLASH_BATTERY_COST } from '../shared/config'
import type { Player } from '../shared/types'

export const FlashStatus = ({ player }: { player: Player }) => {
  const { t } = useI18n()
  if (player.flashCooldown > 0) return <span>{t.flashCooling(Math.ceil(player.flashCooldown))}</span>
  if (player.battery < FLASH_BATTERY_COST) return <span>{t.flashEmpty}</span>

  return <span>{t.flashReady}</span>
}
