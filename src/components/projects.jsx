import { useState } from 'react'
import useReveal from './usereveal'
import '../styles/projects.css'
import Doodle from './doodle'
import doodle1 from '../assets/doodle1.svg'
import doodle2 from '../assets/doodle2.svg'
import Title from './title'
import GooglyCat from './googlycat'
import peekCat from '../assets/cat_peek.png'

const projects = [
  { title: 'elysium', description: 'a 2D city builder about growing a city without wrecking the planet. clean up pollution, invest in green design, and build somewhere people love to live.', tools: ['unity', 'procreate', 'figma', 'C#'], repo: 'https://github.com/AKalium/Elysium' },
  { title: 'grail seeker', description: 'a search tool for lovers of vintage and archival fashion. look up a grail piece and compare prices across resale websites like depop, vinted, and ebay.', tools: ['python', 'fastAPI', 'postgreSQL', 'playwright'], repo: '' },
  { title: 'pharmacy desert map', description: 'geospatial web app rendering different pharmacies and in stock medications to visualize lack of available pharmacies in rural areas of Georgia.', tools: ['javascript', 'leaflet', 'geoJSON', 'papa parse', 'vite'], repo: '' },
  { title: 'music diary', description: "a social app for logging and reviewing what you listen to. make a profile, follow friends, and see what they're playing.", tools: ['react', 'javascript', 'vite'], repo: 'https://github.com/janeturi/music-diary' },
  { title: 'stem chatbot', description: 'ai chatbot for the STEM department @ Emory University! made for students on non-linear tracks who need guidance for their major', tools: ['python', 'postgres', 'docker', 'render'], repo: 'https://github.com/janeturi/stem_assistant' },
]

function Card({ project, index, peeking, onPoke }) {
  const [open, setOpen] = useState(false)
  const ref = useReveal()
  return (
    <div ref={ref} className="project-card reveal" style={{ '--i': index }}>
      <button className={peeking ? 'peek up' : 'peek'} onClick={onPoke} tabIndex={peeking ? 0 : -1} aria-hidden={!peeking} aria-label="poke the cat">
        <GooglyCat className="peek-cat" src={peekCat} eyes={[[30, 55, 20], [68.7, 55, 20]]} />
      </button>
      <h3>{project.title}</h3>
      <p>{project.description}</p>
      <div className={open ? 'unfold open' : 'unfold'} inert={!open}>
        <div>
          <div className="project-more">
            <p><b>tools:</b> {project.tools.join(', ')}</p>
            <a href={project.repo} target="_blank" rel="noreferrer">click me!</a>
          </div>
        </div>
      </div>
      <button
        className={open ? 'plus open' : 'plus'}
        onClick={() => setOpen(!open)}
        aria-label={open ? 'hide details' : 'show details'}
        aria-expanded={open}
      >
        +
      </button>
    </div>
  )
}

export default function Projects() {
  const [spot, setSpot] = useState(1)
  const poke = () => setSpot((spot + 1 + Math.floor(Math.random() * (projects.length - 1))) % projects.length)

  return (
    <section id="projects">
        <Doodle src={doodle1} size={180} rotate={-10} style={{ top: '20%', right: '4%' }} />
            <Doodle src={doodle2} size={200} rotate={12} style={{ bottom: '40%', left: '3%' }} />
                <div className="projects-inner">
                    <Title>projects</Title>
                    <div className="projects-grid">
                    {projects.map((p, i) => <Card key={p.title} project={p} index={i} peeking={spot === i} onPoke={poke} />)}
                    </div>
                </div>
    </section>
  )
}