'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowDownRight, ArrowRight, Binary, BookOpen, CircuitBoard, Database, Layers3, ScanLine, Server, Workflow } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { process, skills } from '@/content/profile';
import type { Stage } from '@/content/projects';

function handleArrows(event: KeyboardEvent<HTMLButtonElement>, index: number, count: number, onChange: (choice: number) => void, refs: (HTMLButtonElement | null)[]) {
  const key = event.key;
  if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) return;
  event.preventDefault();
  const step = key === 'ArrowRight' || key === 'ArrowDown' ? 1 : -1;
  const next = key === 'Home' ? 0 : key === 'End' ? count - 1 : (index + count + step) % count;
  onChange(next);
  refs[next]?.focus();
}

const icons = [ScanLine, Database, Workflow, BookOpen];

export function Architecture({ stages, label = 'System architecture' }: { stages: readonly Stage[]; label?: string }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduced = useReducedMotion();
  const id = useId();

  return (
    <div className="architecture" aria-label={label}>
      <div className="architecture-tabs" role="tablist" aria-label={label}>
        {stages.map((stage, index) => {
          const Icon = icons[index] ?? CircuitBoard;
          return <button key={stage.label} ref={(node) => { refs.current[index] = node; }} type="button" role="tab" id={`${id}-stage-${index}`} tabIndex={active === index ? 0 : -1} aria-selected={active === index} aria-controls={`${id}-stage-content`} onClick={() => setActive(index)} onKeyDown={(event) => handleArrows(event, index, stages.length, setActive, refs.current)}>
            <Icon size={20} strokeWidth={1.4} aria-hidden="true" />
            <span>{stage.label}</span>
            {index < stages.length - 1 && <ArrowRight className="stage-arrow" size={13} aria-hidden="true" />}
          </button>;
        })}
      </div>
      <div role="tabpanel" id={`${id}-stage-content`} aria-labelledby={`${id}-stage-${active}`} tabIndex={0} className="architecture-content">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={active} initial={{ opacity: reduced ? 1 : .3, y: reduced ? 0 : 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: reduced ? 1 : .3 }} transition={{ duration: reduced ? 0 : .15 }}>
            <span className="mono architecture-tech">{stages[active].tech}</span>
            <p>{stages[active].detail}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

const skillIcons = [CircuitBoard, ScanLine, Layers3, Server, Database, Binary, Workflow, BookOpen];

export function SkillsMap() {
  const [selected, select] = useState(0);

  return (
    <div className="skills-board">
      <div className="skill-menu" aria-label="Highlight a skill group">
        {skills.map((skill, index) => {
          const Icon = skillIcons[index];
          return <button className="skill-select" key={skill.name} type="button" aria-pressed={selected === index} onClick={() => select(index)}><Icon size={17} strokeWidth={1.4} aria-hidden="true" /><span>{skill.name}</span><ArrowDownRight size={14} aria-hidden="true" /></button>;
        })}
      </div>
      <div className="skill-map">
        <div className="map-diagram" aria-hidden="true">
          <svg viewBox="0 0 552 224" preserveAspectRatio="none">
            {skills.map((skill, index) => {
              const x = index < 4 ? 41 : 511;
              const y = 35 + (index % 4) * 51;
              const path = `M${x} ${y}H${index < 4 ? 139 : 412}L${index < 4 ? 219 : 333} 112H276`;
              return <g key={skill.name} className={selected === index ? 'map-active' : ''}><path d={path} /><circle cx={x} cy={y} r="5" /></g>;
            })}
            <path className="hub" d="M276 67 317 90 317 134 276 157 235 134 235 90Z" />
            <circle className="map-core" cx="276" cy="112" r="8" />
          </svg>
        </div>
        <div className="skill-details" aria-live="polite">
          <h3>{skills[selected].name}</h3>
          <ul>{skills[selected].items.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      </div>
      <details className="skills-all"><summary>Read the complete skills list</summary><div className="skill-list">{skills.map((skill) => <div key={skill.name}><h4>{skill.name}</h4><p>{skill.items.join(', ')}</p></div>)}</div></details>
    </div>
  );
}

export function ProcessSteps() {
  const [selected, select] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  return (
    <div className="process-steps">
      <div className="process-tabs" role="tablist" aria-label="Engineering process" aria-orientation="vertical">
        {process.map((step, index) => <button key={step.title} type="button" role="tab" ref={(node) => { refs.current[index] = node; }} tabIndex={selected === index ? 0 : -1} id={`${id}-step-${index}`} aria-controls={`${id}-process-content`} aria-selected={selected === index} onClick={() => select(index)} onKeyDown={(event) => handleArrows(event, index, process.length, select, refs.current)}><small>{String(index + 1).padStart(2, '0')}</small>{step.title}<ArrowDownRight size={16} aria-hidden="true" /></button>)}
      </div>
      <div className="process-explanation" role="tabpanel" tabIndex={0} aria-labelledby={`${id}-step-${selected}`} id={`${id}-process-content`}><span className="mono">Step {selected + 1} of {process.length}</span><h3>{process[selected].title}</h3><p>{process[selected].detail}</p></div>
    </div>
  );
}
