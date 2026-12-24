'use client';

import { useState } from 'react';
import { ArrowUpRight, Plane } from 'lucide-react';
import { motion } from 'motion/react';
import type { ResumeOption } from '@/data/resumes';
import { SITE } from '@/data/site';
import { useMotionPreference } from './useMotionPreference';
import styles from './ResumeWallet.module.css';

function Paperclip() {
  return (
    <svg className={styles.clip} viewBox="0 0 44 100" aria-hidden fill="none">
      <defs>
        <linearGradient id="clip-metal" x1="0" y1="0" x2="1" y2=".15">
          <stop stopColor="#793700"/><stop offset=".1" stopColor="#fff4b3"/>
          <stop offset=".23" stopColor="#98601e"/><stop offset=".42" stopColor="#ffdf79"/>
          <stop offset=".7" stopColor="#754200"/><stop offset=".9" stopColor="#ffda74"/>
          <stop offset="1" stopColor="#804000"/>
        </linearGradient>
      </defs>
      <path id="wire" d="M6 24V18a16 16 0 0 1 32 0v61a13.5 13.5 0 0 1-27 0V34a9 9 0 0 1 18 0v38" />
      <use href="#wire" stroke="#623603" strokeWidth="4.6" strokeLinecap="round"/>
      <use href="#wire" stroke="url(#clip-metal)" strokeWidth="3.4" strokeLinecap="round"/>
      <use href="#wire" stroke="#fff8bf" strokeWidth="1" transform="translate(-.65 -.55)"/>
    </svg>
  );
}

function ResumePreview({ resume }: { resume: ResumeOption }) {
  return (
    <div className={styles.preview} data-cv={resume.code}>
      <div className={styles.paper} key={resume.code}>
        <div>
          <p className={styles.name}>{SITE.name}</p>
          <h3><span>{resume.title}</span></h3>
        </div>
        <div className={styles.work}>
          <h4>Selected work</h4>
          {resume.highlights.map(([project, detail]) => (
            <p key={project}><strong>{project}</strong>{detail}</p>
          ))}
        </div>
        <div className={styles.skills}>
          <h4>Skills</h4>
          <ul>{resume.skills.map(skill => <li key={skill}>{skill}</li>)}</ul>
        </div>
        <a href={resume.href} target="_blank" rel="noreferrer" aria-label={'Open CV for ' + resume.title + ' in a new tab'}>
          Open CV <ArrowUpRight aria-hidden />
        </a>
      </div>
      <Paperclip />
    </div>
  );
}

export function ResumeWallet({ resumes }: { resumes: ResumeOption[] }) {
  const [selected, setSelected] = useState(resumes[0].code);
  const active = resumes.find(cv => cv.code === selected) ?? resumes[0];
  const cards = [...resumes.filter(cv => cv !== active), active];
  const reduced = useMotionPreference();

  return (
    <div className={styles.wallet}>
      <div className={styles.case}>
        <div className={styles.stack} data-count={cards.length} role="group" aria-label="Choose a CV to preview">
          {cards.map(cv => {
            const front = cv === active;
            return (
              <motion.a key={cv.code} className={styles.pass} data-cv={cv.code}
                layout={reduced ? false : 'position'} transition={{ duration: .41, ease: [.2, .75, .22, 1] }}
                href={cv.href} target="_blank" rel="noreferrer" aria-current={front || undefined}
                aria-label={front ? 'Open ' + cv.title + ' CV in a new tab' : 'Preview ' + cv.title + ' CV'}
                onClick={event => {
                  // Keep direct file links for modified clicks and browsers without JavaScript.
                  if (front || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  setSelected(cv.code);
                }}>
                <span className={styles.face}>
                  <span className={styles.heading}>
                    <span className={styles.emblem} aria-hidden />
                    <strong>{cv.title}</strong>
                    <span className={styles.code}><small>CV No.</small>{cv.code}</span>
                  </span>
                  {front && (
                    <span className={styles.ticket}>
                      <span className={styles.proof}>
                        {cv.metrics.map(metric => (
                          <span key={metric.label}>
                            <small>{metric.label}</small>
                            <b>{metric.value}</b>
                            {metric.context}
                          </span>
                        ))}
                        <Plane aria-hidden />
                      </span>
                      <span className={styles.stub}>
                        <span>
                          <strong>{SITE.name}</strong>
                          {cv.skills.map(skill => <small key={skill}>{skill}</small>)}
                        </span>
                        <span>Open CV <ArrowUpRight aria-hidden /></span>
                      </span>
                    </span>
                  )}
                </span>
              </motion.a>
            );
          })}
        </div>
        <span className="sr-only" aria-live="polite">{active.title} CV selected</span>
        <ResumePreview resume={active} />
      </div>
    </div>
  );
}
