'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, useGLTF } from '@react-three/drei';
import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { Group, MathUtils, Object3D, Vector3 } from 'three';

type RigProps = {
  inspect: boolean;
  holder: RefObject<HTMLDivElement | null>;
  onReady: () => void;
  onError: () => void;
};

class CanvasBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function Rig({ inspect, holder, onReady, onError }: RigProps) {
  const { scene } = useGLTF('/media/overhaul/retrieval.glb');
  const model = useMemo(() => scene.clone(true), [scene]);
  const modules = useRef<({ node: Object3D; base: number } | null)[]>([]);
  useEffect(() => {
    modules.current = Array.from({length:5},(_,index) => {
      const node = model.getObjectByName(`Layer_${index+1}`);
      return node ? { node, base:node.position.y } : null;
    });
  },[model]);
  const target = useMemo(() => new Vector3(),[]);
  const progress = useRef(0);
  const inspection = useRef({ start:0, from:0, to:0, value:0 });
  const pulse = useRef<Group>(null);
  const frame = useThree();
  const callbacks = useRef({ onReady, onError });
  useEffect(() => { callbacks.current = { onReady, onError }; },[onReady,onError]);
  useEffect(() => {
    const section = holder.current?.closest<HTMLElement>('[data-cut]');
    if (!section) return;
    const sync = () => { progress.current = Number(section.style.getPropertyValue('--p')); frame.invalidate(); };
    const lost = (event: Event) => { event.preventDefault(); callbacks.current.onError(); };
    section.addEventListener('cut:render',sync);
    frame.gl.domElement.addEventListener('webglcontextlost',lost);
    sync();
    const ready = requestAnimationFrame(() => callbacks.current.onReady());
    return () => {
      cancelAnimationFrame(ready);
      section.removeEventListener('cut:render',sync);
      frame.gl.domElement.removeEventListener('webglcontextlost',lost);
    };
  },[frame,holder]);
  useEffect(() => { frame.invalidate(); },[frame,inspect]);
  useFrame(({ camera,invalidate }) => {
    const p=progress.current;
    const motion = inspection.current;
    const now = performance.now();
    const requested = inspect ? 1 : 0;
    if (requested !== motion.to) {
      motion.start = now;
      motion.from = motion.value;
      motion.to = requested;
    }
    const time = MathUtils.clamp((now-motion.start)/360,0,1);
    motion.value = MathUtils.lerp(motion.from,motion.to,MathUtils.smoothstep(time,0,1));
    if (time<1) invalidate();
    const expansion = MathUtils.lerp(MathUtils.smoothstep(p,.20,.68)*.48,1,motion.value);
    for (let i=0; i<modules.current.length; i++) {
      const part=modules.current[i];
      if(part)part.node.position.y=part.base+expansion*(.36+i*.16);
    }
    const angle=MathUtils.lerp(.66,-.65,MathUtils.smoothstep(p,.08,.9));
    const radius=MathUtils.lerp(8.6,6.6,MathUtils.smoothstep(p,.06,.66));
    const height=3.0+Math.sin(p*Math.PI*.72)*4.6;
    camera.position.set(Math.sin(angle)*radius,height,Math.cos(angle)*radius);
    target.set(Math.sin(p*Math.PI)*.18,.55+expansion*.34,0);
    camera.lookAt(target);
    if(pulse.current) {
      const travel=MathUtils.smoothstep(p,.1,.91);
      pulse.current.position.set(-2.55+travel*5.1,.47,Math.sin(travel*Math.PI)*-.55);
    }
  });
  return <>
    <ambientLight intensity={.76} />
    <directionalLight intensity={2.6} position={[-4,5,7]} color="#eedfff" />
    <Environment resolution={64} frames={1} environmentIntensity={.83}>
      <Lightformer position={[0,5,0]} rotation={[Math.PI/2,0,0]} intensity={3.9} scale={[8,4,1]} />
      <Lightformer position={[0,2,-4]} intensity={2.5} scale={[8,.7,1]} color="#c7b2ff" />
    </Environment>
    <primitive object={model} />
    <group ref={pulse}><mesh><boxGeometry args={[.26,.065,.07]} /><meshBasicMaterial color="#9cf2ff" /></mesh></group>
  </>;
}

export function RetrievalRig(props: RigProps) {
  return <CanvasBoundary onError={props.onError}>
    <Canvas camera={{position:[4,4,7],fov:38}} dpr={[1,1.25]} frameloop="demand">
      <Suspense fallback={null}><Rig {...props} /></Suspense>
    </Canvas>
  </CanvasBoundary>;
}
