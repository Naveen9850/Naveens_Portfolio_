'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, OrthographicCamera, useGLTF } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, type RefObject } from 'react';
import { AnimationMixer, type AnimationAction } from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import type { ContactBeat, ContactFrame } from './contact-film';

type Props = {
  frame: RefObject<ContactFrame>;
  onReady: () => void;
  onFailure: () => void;
  onCelebrate: () => void;
  active: boolean;
  canStart: () => boolean;
  showBeat: (beat: ContactBeat) => void;
};

function contactBeat(progress: number): ContactBeat {
  if (progress < .14) return 'sleep';
  if (progress < .38) return 'wake';
  if (progress < .58) return 'walk';
  if (progress < .76) return 'jump';
  if (progress < .90) return 'land';
  return 'point';
}

function Camera() {
  const size = useThree(state => state.size);
  return <OrthographicCamera makeDefault position={[.12, 3.85, 12]}
    zoom={Math.min(size.width / 9.25, size.height / 6.15)}
    onUpdate={camera => camera.lookAt(-.14, 1, .05)} />;
}

function Miniature({ frame, onReady, onCelebrate, canStart, showBeat }: Pick<Props, 'frame' | 'onReady' | 'onCelebrate' | 'canStart' | 'showBeat'>) {
  const asset = useGLTF('/media/contact/miniature.glb', false, true);
  const scene = useMemo(() => clone(asset.scene), [asset.scene]);
  const mixer = useMemo(() => new AnimationMixer(scene), [scene]);
  const active = useRef<{ film: AnimationAction; gestures: Map<string, AnimationAction> } | null>(null);
  const interaction = useRef<{ action: AnimationAction | null; cue: number; time: number }>({ action: null, cue: 0, time: 0 });
  const idle = useRef(0);
  const elapsed = useRef(0);
  const reported = useRef('');
  const replayed = useRef(0);
  const playhead = useRef(0);

  useEffect(() => {
    const clip = asset.animations.find(clip => clip.name === 'ContactFilm');
    if (!clip) throw new Error('Missing ContactFilm animation');
    const film = mixer.clipAction(clip).play();
    film.paused = true;
    const gestures = new Map(asset.animations.filter(item => item !== clip).map(item => {
      const action = mixer.clipAction(item).play();
      action.paused = true;
      action.setEffectiveWeight(0);
      return [item.name, action];
    }));
    active.current = { film, gestures };
    onReady();
    return () => { active.current = null; mixer.stopAllAction(); mixer.uncacheRoot(scene); };
  }, [asset.animations, mixer, onReady, scene]);

  useFrame((_, delta) => {
    const actions = active.current;
    if (!actions) return;
    const duration = actions.film.getClip().duration;
    if (replayed.current !== frame.current.replay) {
      replayed.current = frame.current.replay;
      playhead.current = 0;
      interaction.current.action?.setEffectiveWeight(0);
      interaction.current.action = null;
    }
    if (playhead.current < 1 && (playhead.current > 0 || canStart())) {
      playhead.current = Math.min(1, playhead.current + Math.min(delta, .1) * 1.2 / duration);
    }
    const progress = playhead.current;
    const { gesture, cue } = frame.current;
    const beat = contactBeat(progress);
    if (reported.current !== beat) {
      reported.current = beat;
      showBeat(beat);
    }
    const solo = interaction.current;
    elapsed.current += Math.min(delta, .05);
    const startBreath = progress <= .012;
    const endIdle = progress >= .992;
    const loop = (1 - Math.cos(elapsed.current * 3)) * .5;
    const ambientPose = startBreath ? loop * .38 : endIdle ? -loop * .26 : 0;
    idle.current += (ambientPose - idle.current) * Math.min(1, delta * 12);
    actions.film.time = Math.max(0, Math.min(duration - .001, progress * duration + idle.current));
    if (cue !== solo.cue) {
      solo.action?.setEffectiveWeight(0);
      solo.action = progress >= .90 && gesture ? actions.gestures.get(gesture) ?? null : null;
      solo.time = 0;
      solo.cue = cue;
    }
    let weight = 0;
    if (solo.action) {
      solo.time += delta;
      const length = solo.action.getClip().duration;
      if (progress < .90 || solo.time >= length) {
        solo.action.setEffectiveWeight(0);
        solo.action = null;
      } else {
        weight = Math.min(1, solo.time * 9, (length - solo.time) * 9);
        solo.action.time = solo.time;
        solo.action.setEffectiveWeight(weight);
      }
    }
    actions.film.setEffectiveWeight(1 - weight);
    mixer.update(0);
  });

  return <primitive object={scene} onClick={(event: { object: { name: string } }) => {
    if (event.object.name.includes('skinned')) onCelebrate();
  }} />;
}

function ContextLoss({ onFailure }: Pick<Props, 'onFailure'>) {
  const { gl } = useThree();
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener('webglcontextlost', onFailure);
    return () => canvas.removeEventListener('webglcontextlost', onFailure);
  }, [gl, onFailure]);
  return null;
}

export default function ContactFilmCanvas(props: Props) {
  return <div className="port-contact-canvas" aria-hidden="true">
    <Canvas dpr={[1, 1.5]} frameloop={props.active ? 'always' : 'never'} gl={{ alpha: true, antialias: true }}>
      <Camera />
      <ContextLoss onFailure={props.onFailure} />
      <hemisphereLight color="#ffe6db" groundColor="#826ca3" intensity={2.1} />
      <directionalLight position={[-3, 5, 6]} intensity={2.5} color="#fff1e5" />
      <directionalLight position={[3, 3, -2]} intensity={2.2} color="#b997ff" />
      <Suspense fallback={null}>
        <Environment files="/media/contact/studio-small-03.hdr" environmentIntensity={.45} />
      </Suspense>
      <Suspense fallback={null}><Miniature {...props} /></Suspense>
    </Canvas>
  </div>;
}
