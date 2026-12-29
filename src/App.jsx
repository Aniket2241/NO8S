import './App.css'
import BackgroundStage from './components/BackgroundStage.jsx'
import PrototypeCard from './components/PrototypeCard.jsx'

const palette = [
  { name: 'Ink', value: '#11101a', className: 'swatch-ink' },
  { name: 'Violet', value: '#302552', className: 'swatch-violet' },
  { name: 'Electric lime', value: '#d9ff67', className: 'swatch-lime' },
  { name: 'Signal coral', value: '#ff715f', className: 'swatch-coral' },
]

function App() {
  return (
    <main className="design-page">
      <BackgroundStage />
      <div className="design-orb design-orb-one" aria-hidden="true" />
      <div className="design-orb design-orb-two" aria-hidden="true" />

      <header className="design-topbar">
        <a className="wordmark" href="#visual-system" aria-label="Noteform design system">
          <span className="wordmark-mark" aria-hidden="true">n.</span>
          <span>noteform</span>
        </a>
        <span className="topbar-label">Visual system / 01</span>
      </header>

      <section className="design-intro" id="visual-system" aria-labelledby="design-title">
        <p className="eyebrow"><span className="eyebrow-dot" /> A little space for big thoughts</p>
        <h1 id="design-title" aria-label="Make room for brilliant thinking">Make room<br />for <span>brilliant</span><br />thinking.</h1>
        <p className="intro-copy">
          A vivid, tactile direction for everyday notes. Deep night tones give ideas
          room to glow; crisp type and bright accents keep every word easy to find.
        </p>
        <a className="system-link" href="#palette">
          Explore the visual system <span aria-hidden="true">↘</span>
        </a>
      </section>

      <section className="prototype-section" aria-labelledby="prototype-title">
        <div className="prototype-heading">
          <div>
            <p className="eyebrow panel-eyebrow">03 / Card study</p>
            <h2 id="prototype-title">One thought, caught in glass.</h2>
          </div>
          <p className="panel-note">A tactile sample card with cursor light, gentle tilt, and a clear delete control.</p>
        </div>
        <PrototypeCard />
      </section>

      <section className="system-panel" id="palette" aria-labelledby="palette-title">
        <div className="panel-heading">
          <div>
            <p className="eyebrow panel-eyebrow">01 / Foundation</p>
            <h2 id="palette-title">Color with a pulse.</h2>
          </div>
          <p className="panel-note">High-contrast surfaces, bright signals, and a slow-moving gradient.</p>
        </div>
        <div className="palette-grid" aria-label="Color palette">
          {palette.map((color) => (
            <div className="palette-item" key={color.name}>
              <div className={`palette-swatch ${color.className}`} aria-hidden="true" />
              <div className="palette-label">
                <span>{color.name}</span>
                <code>{color.value}</code>
              </div>
            </div>
          ))}
        </div>
        <div className="type-sample">
          <div>
            <p className="eyebrow panel-eyebrow">02 / Type</p>
            <p className="type-kicker">Expressive display / quiet utility</p>
          </div>
          <p className="type-line">Thoughts, in <em>motion.</em></p>
        </div>
      </section>
      <footer className="design-footer">Built for the spark, designed for the everyday.</footer>
    </main>
  )
}

export default App
