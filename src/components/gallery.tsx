'use client';

import Image from 'next/image';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useId, useRef, useState } from 'react';
import type { ProjectImage } from '@/content/projects';

export function Gallery({ images, theme = 'law', interactiveTilt = true }: { images: readonly ProjectImage[]; theme?: string; interactiveTilt?: boolean }) {
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const expand = useRef<HTMLButtonElement>(null);
  const id = useId();
  const reduced = useReducedMotion();
  const current = images[active];
  const mobile = current.width < 500;
  const move = (by: number) => setActive((index) => (index + by + images.length) % images.length);

  return (
    <div className={`gallery gallery-${theme}`} aria-label="Project screenshots">
      <div className="device-stage" onPointerMove={(event) => {
        if (!interactiveTilt || reduced || event.pointerType !== 'mouse') return;
        const bounds = event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - .5;
        const y = (event.clientY - bounds.top) / bounds.height - .5;
        event.currentTarget.style.setProperty('--tilt-x', `${-y * 7}deg`);
        event.currentTarget.style.setProperty('--tilt-y', `${x * 9}deg`);
      }} onPointerLeave={(event) => {
        event.currentTarget.style.removeProperty('--tilt-x');
        event.currentTarget.style.removeProperty('--tilt-y');
      }}>
        <div className={mobile ? 'device device-phone' : 'device'}>
          <div className="device-top" aria-hidden="true"><i /><i /><i /><span /></div>
          <div className="device-screen" id={`${id}-image`}>
            <AnimatePresence initial={false} mode="wait">
              <motion.div className="device-image" key={current.src} initial={{ opacity: reduced ? 1 : .45 }} animate={{ opacity: 1 }} exit={{ opacity: reduced ? 1 : .45 }} transition={{ duration: reduced ? 0 : .18 }}>
                <Image src={current.src} alt={current.alt} width={current.width} height={current.height} sizes="(max-width: 760px) 90vw, 900px" unoptimized />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <button ref={expand} type="button" className="gallery-expand icon-button" aria-label="Open screenshot full size" onClick={() => dialog.current?.showModal()}><Maximize2 size={17} aria-hidden="true" /></button>
      </div>
      <div className="gallery-controls">
        <span className="gallery-caption" aria-live="polite">{current.caption}</span>
        {images.length > 1 && <div className="gallery-buttons">
          <button aria-label="Previous screenshot" className="icon-button" type="button" onClick={() => move(-1)}><ChevronLeft size={17} aria-hidden="true" /></button>
          <span aria-label={`Screenshot ${active + 1} of ${images.length}`}>{String(active + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}</span>
          <button aria-label="Next screenshot" className="icon-button" type="button" onClick={() => move(1)}><ChevronRight size={17} aria-hidden="true" /></button>
        </div>}
      </div>
      <dialog ref={dialog} className="gallery-dialog" aria-labelledby={`${id}-title`} onClose={() => expand.current?.focus()} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className="dialog-inner">
          <div className="dialog-top"><p id={`${id}-title`}>{current.caption}</p><button type="button" aria-label="Close screenshot" className="icon-button" onClick={() => dialog.current?.close()}><X size={20} aria-hidden="true" /></button></div>
          <Image src={current.src} alt={current.alt} width={current.width} height={current.height} unoptimized />
        </div>
      </dialog>
    </div>
  );
}
