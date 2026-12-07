import { useI18n } from '../i18n/language'
import { MAZES } from '../shared/mazes'

export const MazeName = ({ mazeId }: { mazeId: number }) => {
  const { language } = useI18n()

  return <div className="maze-name">{MAZES[mazeId].name[language]}</div>
}
