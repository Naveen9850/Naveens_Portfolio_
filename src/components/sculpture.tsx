'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, useGLTF } from '@react-three/drei';
import { useEffect, useMemo, useRef } from 'react';
import { Group, Object3D, Vector3 } from 'three';

const cameraOrigin = new Vector3(4.5, 4.4, 7.2);
const cameraClose = new Vector3(2.9, 2.4, 5.8);
const target = new Vector3();
const desired = new Vector3();

type SculptureProps = { progress: { current: number }; visible: { current: boolean }; onReady: () => void };

function Sculpture({ progress, visible, onReady }: SculptureProps) {
  const { scene } = useGLTF('/media/signal-core.glb', false, true);
  const sculpt = useMemo(() => scene.clone(true), [scene]);
  const pieces = useMemo(() => {
    const list: { node: Object3D; origin: Vector3; direction: Vector3; phase: number }[] = [];
    for (const node of sculpt.children) {
      const match = node.name.match(/(\d{2})$/);
      if (!match) continue;
      const phase = (Number(match[1]) / 9) * Math.PI * 4;
      list.push({ node, origin: node.position.clone(), phase, direction: new Vector3(Math.cos(phase), Math.sin(phase * 1.5) * .35, -Math.sin(phase)) });
    }
    return list;
  }, [sculpt]);
  const group = useRef<Group>(null);
  const impulse = useRef(0);
  const { camera, invalidate, gl } = useThree();
  const mount = useRef(0);

  useEffect(() => {
    mount.current = performance.now();
    const pointer = (event: PointerEvent) => {
      if (!visible.current || event.pointerType !== 'mouse') return;
      impulse.current = ((event.clientX / window.innerWidth) - .5) * .14;
      invalidate();
    };
    const refresh = () => invalidate();
    window.addEventListener('pointermove', pointer, { passive: true });
    window.addEventListener('scroll', refresh, { passive: true });
    const lost = (event: Event) => {
      event.preventDefault();
      gl.domElement.dispatchEvent(new CustomEvent('signal-context-lost', { bubbles: true }));
    };
    gl.domElement.addEventListener('webglcontextlost', lost);
    const ready = requestAnimationFrame(onReady);
    return () => {
      cancelAnimationFrame(ready);
      window.removeEventListener('pointermove', pointer);
      window.removeEventListener('scroll', refresh);
      gl.domElement.removeEventListener('webglcontextlost', lost);
    };
  }, [gl, invalidate, onReady, visible]);

  useFrame((_, delta) => {
    const p = progress.current;
    const blend = 1 - Math.exp(-delta * 8);
    const open = Math.max(0, (p - .19) / .81);
    desired.copy(cameraOrigin).lerp(cameraClose, p);
    desired.x += impulse.current * 4;
    camera.position.lerp(desired, blend);
    camera.lookAt(target);
    if (group.current) {
      group.current.rotation.y += (p * .66 + impulse.current * 1.4 - group.current.rotation.y) * blend;
      group.current.rotation.z += (-p * .16 - group.current.rotation.z) * blend;
    }
    for (const { node, origin, direction, phase } of pieces) {
      desired.copy(origin).addScaledVector(direction, open * (.55 + Math.sin(phase) * .15));
      node.position.lerp(desired, blend);
    }
    const unsettled = Math.abs((group.current?.rotation.y ?? 0) - (p * .66 + impulse.current * 1.4)) > .001;
    if (visible.current && (unsettled || performance.now() - mount.current < 550)) invalidate();
  });

  return (
    <>
      <ambientLight intensity={.34} />
      <directionalLight color="#dae2ff" intensity={2.1} position={[3, 6, 4]} />
      <Environment frames={1} resolution={128} environmentIntensity={1.08}>
        <Lightformer color="#e9edff" intensity={4.4} position={[2, 5, 3]} rotation={[Math.PI / 2, 0, 0]} scale={[6, 4, 1]} />
        <Lightformer color="#8e99ee" intensity={2.8} position={[-5, 1.7, 0]} rotation={[0, Math.PI / 2, 0]} scale={[6, 1.5, 1]} />
        <Lightformer color="#f9d5af" intensity={3} position={[4, 1.5, -4]} rotation={[0, -Math.PI / 2, 0]} scale={[5, 1.4, 1]} />
        <Lightformer color="#b3c5fb" intensity={1.35} position={[0, -4, 3]} rotation={[-Math.PI / 2, 0, 0]} scale={[4, 1, 1]} />
      </Environment>
      <group ref={group}><primitive object={sculpt} /></group>
    </>
  );
}

export default function SculptureScene(props: SculptureProps) {
  return (
    <Canvas frameloop="demand" camera={{ position: [4.5, 4.4, 7.2], fov: 31 }} gl={{ alpha: true, antialias: true }} dpr={[1, 1.35]}>
      <Sculpture {...props} />
    </Canvas>
  );
}
