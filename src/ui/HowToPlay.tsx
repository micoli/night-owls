import { useI18n } from '../i18n/language'
import * as config from '../shared/config'

export const HowToPlay = () => {
  const { t } = useI18n()

  return (
  <section className="home-rules">
    <article className="hider">
      <h2>{t.hiders}</h2>
      <p>{t.hiderRules(config.FUSES_TO_OPEN_EXIT, config.ROUND_SECONDS)}</p>
    </article>
    <article className="seeker">
      <h2>{t.seekers}</h2>
      <p>{t.seekerRules(config.CATCH_SECONDS)}</p>
    </article>
    <p className="mode-rules">
      <strong>{t.modes.prison.name}</strong> : {t.prisonRules(config.RESCUE_SECONDS)}
    </p>
    <p className="mode-rules">
      <strong>{t.modes.freeForAll.name}</strong> : {t.freeForAllRules}
    </p>
    <p className="mode-rules">
      <strong>{t.modes.armedPrey.name}</strong> : {t.armedPreyRules(config.FLASH_BLIND_SECONDS)}
    </p>
    <dl>
      <dt>{t.turnKeys}</dt>
      <dd>{t.turn}</dd>
      <dt>{t.moveKeys}</dt>
      <dd>{t.move}</dd>
      <dt>{t.sneakKey}</dt>
      <dd>{t.sneak}</dd>
      <dt>{t.flashlightKey}</dt>
      <dd>{t.flashlight}</dd>
      <dt>E</dt>
      <dd>{t.flash}</dd>
    </dl>
  </section>
  )
}
