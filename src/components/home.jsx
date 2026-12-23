import '../styles/home.css'
import cat from '../assets/cat.svg'
import GooglyCat from './googlycat'
import DrawingPad from './drawingpad'

export default function Home() {
  return (
    <section id="home">
      <div className="home-content">
        <GooglyCat className="cat" src={cat} eyes={[[32, 33.3, 18], [58.5, 23.1, 16.9]]} />
        <h1>janet's diary</h1>
      </div>
      <DrawingPad />
    </section>
  )
}
