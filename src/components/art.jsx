import { useState } from 'react'
import '../styles/art.css'
import Title from './title'
import useDrag from './usedrag'
import Meltdown from './meltdown'

const photos = require.context('../assets/art', false, /\.(png|jpe?g|webp|gif)$/i)

const notes = {
  '1_end_ai.jpg': { alt: 'person with a chained red button, between a pink flesh monster and a robot rabbit', text: 'ap art submission on ai ethics' },
  '2_forest_and_machines.jpg': { alt: 'two figures embracing on a grassy cliff as a forest turns into inked pipes and machines', text: 'ap art submission on ai ethics' },
  '3_eisenman_study.jpg': { alt: 'large green face staring down a man in a yellow plaid cap', text: 'recreation of a painting by nicole eisenman, intro to painting fall 2026' },
  '4_abstract.jpg': { alt: 'colorful abstract painting of circles, dots and scalloped shapes', text: 'intro to painting, fall 2026' },
  '5_collage.jpg': { alt: 'black and white cut paper collage of organic shapes', text: 'modes of visual thinking, spring 2026' },
  '6_charcoal.jpg': { alt: 'sketchbook drawing of stretched organic shapes with dark shading', text: 'modes of visual thinking, spring 2026' },
}

function Piece({ name, onPress }) {
  const { translate, handlers } = useDrag()
  const { alt = '', text = '' } = notes[name.slice(2)] ?? {}
  return (
    <figure className="piece" style={{ translate }} {...handlers}>
      <div className="photo">
        <img src={photos(name)} alt={alt} draggable="false" />
        {name === './1_end_ai.jpg' && (
          <button
            className="red-button"
            aria-label="end ai?"
            style={{ backgroundImage: `url(${photos(name)})` }}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onPress}
          />
        )}
      </div>
      <figcaption>{text}</figcaption>
    </figure>
  )
}

export default function Art() {
  const [pressed, setPressed] = useState(false)
  return (
    <section id="art">
      <div className="projects-inner">
        <Title>art</Title>
        <div className="scrapbook">
          {photos.keys().map((name) => <Piece key={name} name={name} onPress={() => setPressed(true)} />)}
        </div>
      </div>
      {pressed && <Meltdown />}
    </section>
  )
}
