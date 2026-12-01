import { Reveal } from './Reveal'

type SectionHeadingProps = {
  id: string
  game: string
  plain: string
  level?: 1 | 2 | 3 | 4 | 5 | 6
}

export function SectionHeading({ id, game, plain, level = 2 }: SectionHeadingProps) {
  const Heading = `h${level}` as const

  return (
    <Reveal effect="type">
      <header className="section-head">
        <Heading id={id} tabIndex={-1}>
          <span className="section-head-game">{game}</span>{' '}
          <span className="section-head-plain">{plain}</span>
        </Heading>
      </header>
    </Reveal>
  )
}
