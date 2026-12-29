import { useEffect, useRef } from 'react'
import projects from '../data/projects.json'
import Picture from '../shared/Picture'
import Pocket from '../shared/Pocket'

const [starconnect, doob] = projects

function Card({ project, onOpen, onNear, children }) {
  return (
    <button type="button" className="fcard" data-project={project.id} style={{ background: project.tint }} onClick={onOpen} onPointerEnter={onNear} onFocus={onNear}>
      <span className="tx">
        <span className="nm">{project.name}</span>
        <span className="ln">{project.line}</span>
      </span>
      {children}
      <span className="look">Look inside</span>
    </button>
  )
}

export default function Projects({ onOpen, onNear, onPocketVisible }) {
  const pocketRef = useRef(null)
  useEffect(() => onPocketVisible(pocketRef.current.querySelector('.hand')), [onPocketVisible])
  return (
    <section className="sec">
      <h2 className="big">Projects</h2>
      <div className="duo" ref={pocketRef}>
        <Card project={starconnect} onOpen={() => onOpen(0)} onNear={onNear}>
          <Picture name="starconnect-find" className="fan f0" sizes="178px" />
          <Picture name="starconnect-meet" className="fan f1" sizes="178px" alt="A live video session on StarConnect" />
          <Picture name="starconnect-earnings" className="fan f2" sizes="178px" />
        </Card>
        <Card project={doob} onOpen={() => onOpen(1)} onNear={onNear}>
          <Picture name="doob-dashboard" className="dash" sizes="(max-width: 719.98px) 280px, min(42vw, 640px)" alt="The Doob shop dashboard" />
          <Picture name="doob-item" className="item" sizes="136px" />
        </Card>
        <Pocket onOpen={onOpen} />
      </div>
    </section>
  )
}
