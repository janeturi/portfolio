import { useEffect, useRef, useState } from 'react'
import '../styles/meltdown.css'

const CAT = String.raw`
          _____
        / >    7
        |   -  -|
      /' =___x_/
     /        |
    /    \    /
   |     | | |
 __|     | | |
/  |     | | |
| ( \____\_)_)
 \__)`

const sleep = (ms) => new Promise((done) => setTimeout(done, ms))

const type = async (text, show, speed) => {
  for (let i = 1; i <= text.length; i++) {
    show(text.slice(0, i))
    await sleep(speed)
  }
}

export default function Meltdown() {
  const [cat, setCat] = useState('')
  const [question, setQuestion] = useState('')
  const [reply, setReply] = useState('')
  const [asking, setAsking] = useState(false)
  const [on, setOn] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    let live = true
    const steps = [
      () => sleep(3000),
      () => setOn(true),
      () => sleep(700),
      () => type(CAT, (t) => live && setCat(t), 12),
      () => sleep(700),
      () => type('why? :-(', (t) => live && setQuestion(t), 180),
      () => setAsking(true),
    ]
    const run = async () => {
      for (const step of steps) if (live) await step()
    }
    document.body.classList.add('freak')
    run()
    return () => {
      live = false
      document.body.classList.remove('freak')
    }
  }, [])

  useEffect(() => {
    if (asking) inputRef.current.focus()
  }, [asking])

  const answer = async (e) => {
    e.preventDefault()
    if (inputRef.current.readOnly) return
    inputRef.current.readOnly = true
    await sleep(600)
    await type('...', setReply, 600)
    await sleep(1200)
    await type('...\nlets try again', setReply, 70)
    await sleep(1500)
    window.location.reload()
  }

  return on && (
    <div className="terminal" onClick={() => inputRef.current?.focus()}>
      <pre aria-hidden="true">{cat}</pre>
      <p>{question}</p>
      {asking && (
        <form onSubmit={answer}>
          &gt; <input ref={inputRef} aria-label="why?" autoComplete="off" spellCheck="false" />
        </form>
      )}
      <p aria-live="polite">{reply}</p>
    </div>
  )
}
