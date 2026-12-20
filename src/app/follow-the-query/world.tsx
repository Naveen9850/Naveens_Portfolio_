'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, type RefObject } from 'react';
import { CatmullRomCurve3, Color, Group, MathUtils, PerspectiveCamera, Raycaster, TubeGeometry, Vector2, Vector3 } from 'three';
import { queryFrameEvent, type OpeningFrame } from './opening';
import { stationDepth, Stations } from './stations';
import { openProjectEvent } from './project-gallery';

const room = new Color('#262138');
const floor = '#343041';
const wall = '#514365';
const ceramic = '#A592AF';
const token = '#EBD5FF';
const locations = [
  [-2.5, .025, 3.9], [-1.72, .025, .95], [1.22, .025, -1.23],
  [.72, .025, -3.9], [.20, .025, -6.5], [.13, .025, -9.0],
  ...Array.from({ length: 6 }, (_, i) => [Math.sin(i * .93) * .36, .026, stationDepth(i)]),
  [0, .035, stationDepth(6) + .24],
];
const path = new CatmullRomCurve3(locations.map(point => new Vector3(...point)));

const cameraTrack = new CatmullRomCurve3([
  new Vector3(0, 1.97, 6.6),
  new Vector3(.32, 1.97, 3.4),
  new Vector3(1.28, 1.68, .86),
  new Vector3(1.03, 1.53, -1.69),
  new Vector3(.69, 1.72, -4.29),
]);
const viewTrack = new CatmullRomCurve3([
  new Vector3(0, 1.34, -1.4),
  new Vector3(.51, 1.34, -2.66),
  new Vector3(.80, 1.42, -4.5),
  new Vector3(.33, 1.21, -7.35),
  new Vector3(.59, 1.14, -8.45),
]);

// Camera and target coordinates are relative to each station's cable position.
const stationCameras = [
  { eye: [-.38, 1.82, 5.35], look: [.15, 1.44, 0], fov: 42 },
  { eye: [-.77, 2.46, 4.45], look: [.05, .25, -.34], fov: 57 },
  { eye: [.12, 1.76, 5.15], look: [-.12, 1.55, 0], fov: 45 },
  { eye: [-.12, 2.16, 4.85], look: [.12, .52, -.5], fov: 55 },
  { eye: [.50, 1.79, 4.0], look: [.13, 1.58, 0], fov: 43 },
  { eye: [-.35, 1.97, 4.85], look: [.12, .81, 0], fov: 52 },
  { eye: [.02, 1.59, 4.45], look: [0, 1.57, 0], fov: 43 },
].map(({ eye, look, fov }, index) => ({
  eye: new Vector3(eye[0], eye[1], eye[2] + stationDepth(index)),
  look: new Vector3(look[0], look[1], look[2] + stationDepth(index)),
  fov,
}));

type WorldProps = {
  frame: RefObject<OpeningFrame>;
  onReady: () => void;
  onFailure: () => void;
};

function Fins() {
  const { scene } = useGLTF('/media/follow-the-query/threshold.glb', false, true);
  return <primitive object={scene} />;
}

function Architecture() {
  return (
    <>
      <mesh position={[0, -.075, -5]}>
        <boxGeometry args={[24, .15, 155]} />
        <meshStandardMaterial color={floor} metalness={.18} roughness={.58} />
      </mesh>
      <mesh position={[0, 5.35, -31]}>
        <boxGeometry args={[24, .1, 104]} />
        <meshStandardMaterial color="#232033" />
      </mesh>
      <mesh position={[0, 2.8, -77]}>
        <boxGeometry args={[15, 6.4, .12]} />
        <meshStandardMaterial color={wall} />
      </mesh>
      {[-1, 1].map(side => (
        <group key={side}>
          <mesh position={[side * 5.25, 2.65, -32]}>
            <boxGeometry args={[.13, 5.3, 98]} />
            <meshStandardMaterial color={wall} roughness={.65} />
          </mesh>
          {Array.from({ length: 9 }, (_, index) => (
            <group key={index} position={[0, 0, 5 - 2 * index]}>
              <mesh position={[side * 5.17, 2.62, 0]}>
                <boxGeometry args={[.026, 5.2, .027]} />
                <meshStandardMaterial color="#29253A" />
              </mesh>
              <mesh position={[side * 3.29, .002, 0]}>
                <boxGeometry args={[3.1, .004, .012]} />
                <meshStandardMaterial color="#655978" />
              </mesh>
            </group>
          ))}
          <group name="query-threshold-post" position={[side * (side === 1 ? .96 : 1.19), 0, -7.70]}>
            <mesh position={[side * .22, .09, -.44]}>
              <boxGeometry args={[.67, .18, 1.72]} />
              <meshStandardMaterial color="#594B66" metalness={.22} roughness={.51} />
            </mesh>
            {Array.from({ length: 4 }, (_, index) => (
              <mesh key={index} position={[side * (.17 + .11 * index), .89, -.38 * index]} rotation={[0, side * .21, side * -.16]}>
                <boxGeometry args={[.145, 1.56 + .11 * index, .57]} />
                <meshStandardMaterial color={ceramic} metalness={.12} roughness={.48} />
              </mesh>
            ))}
          </group>
        </group>
      ))}
    </>
  );
}

function Cinematography({ frame, onReady, onFailure }: WorldProps) {
  const { invalidate, gl, scene, camera } = useThree();
  const threshold = useRef<Group>(null);
  const beam = useRef<Group>(null);
  const ready = useRef(false);
  const cameraVectors = useRef({ position: new Vector3(), target: new Vector3() });
  const tangent = useMemo(() => new Vector3(), []);
  const forward = useMemo(() => new Vector3(0, 0, 1), []);
  const channel = useMemo(() => new TubeGeometry(path, 260, .013, 6, false), []);
  const glow = useMemo(() => new TubeGeometry(path, 260, .039, 8, false), []);
  const followLight = useRef<import('three').PointLight>(null);

  useEffect(() => {
    const canvas = gl.domElement;
    const onLost = (event: Event) => {
      event.preventDefault();
      onFailure();
    };
    const repaint = () => invalidate();
    const ray = new Raycaster();
    const coords = new Vector2();
    let pointerStart: { x: number; y: number; scroll: number } | undefined;
    const hitTest = (event: MouseEvent) => {
      if (Math.abs(frame.current.journey - 3) > .18 || !(event.target instanceof Element)
        || event.target.closest('a, button, summary, header, dialog')) return;
      const bounds = canvas.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right
        || event.clientY < bounds.top || event.clientY > bounds.bottom) return;
      coords.set(2 * (event.clientX - bounds.left) / bounds.width - 1, 1 - 2 * (event.clientY - bounds.top) / bounds.height);
      ray.setFromCamera(coords, camera);
      return ray.intersectObjects(scene.getObjectsByProperty('name', 'query-project-screen'), false)[0]?.object;
    };
    const start = (event: PointerEvent) => {
      pointerStart = { x: event.clientX, y: event.clientY, scroll: scrollY };
    };
    const click = (event: MouseEvent) => {
      const gesture = pointerStart;
      pointerStart = undefined;
      if (!gesture || event.button !== 0 || Math.abs(scrollY - gesture.scroll) > 6
        || Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 7) return;
      const hit = hitTest(event);
      if (hit) window.dispatchEvent(new CustomEvent(openProjectEvent, { detail: hit.userData.index }));
    };
    const hover = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') canvas.closest('.query-stage')?.classList.toggle('query-pickable', Boolean(hitTest(event)));
    };
    const stage = canvas.closest('.query-opening');
    stage?.addEventListener('pointerdown', start as EventListener);
    stage?.addEventListener('pointermove', hover as EventListener);
    stage?.addEventListener('click', click as EventListener);
    window.addEventListener(queryFrameEvent, repaint);
    canvas.addEventListener('webglcontextlost', onLost, { once: true });
    return () => {
      stage?.removeEventListener('pointerdown', start as EventListener);
      stage?.removeEventListener('pointermove', hover as EventListener);
      stage?.removeEventListener('click', click as EventListener);
      window.removeEventListener(queryFrameEvent, repaint);
      canvas.removeEventListener('webglcontextlost', onLost);
    };
  }, [gl, invalidate, onFailure, camera, frame, scene]);

  useEffect(() => () => { channel.dispose(); glow.dispose(); }, [channel, glow]);

  useFrame(({ camera, size }) => {
    const { progress, journey, pointerX, pointerY } = frame.current;
    const { position, target } = cameraVectors.current;
    const phase = MathUtils.smoothstep(progress, .025, 1);
    const mobile = size.width / size.height < .86;
    const lens = camera as PerspectiveCamera;
    const pointerWeight = 1 - MathUtils.smoothstep(phase, 0, .18);
    let fov = MathUtils.lerp(36, stationCameras[0].fov, phase);
    cameraTrack.getPoint(phase, position);
    viewTrack.getPoint(phase, target);
    if (journey >= 0) {
      const index = Math.floor(journey);
      const from = stationCameras[index];
      const to = stationCameras[Math.min(index + 1, stationCameras.length - 1)];
      const ease = MathUtils.smoothstep(journey - index, 0, 1);
      position.copy(from.eye).lerp(to.eye, ease);
      target.copy(from.look).lerp(to.look, ease);
      fov = MathUtils.lerp(from.fov, to.fov, ease);
      if (mobile) {
        const hub = 1 - MathUtils.smoothstep(Math.abs(journey - 2), .04, .64);
        position.x -= .9 * hub;
        target.x -= .9 * hub;
        target.y -= .37 * hub;
      }
    } else {
      const arrival = MathUtils.smoothstep(phase, .72, 1);
      position.lerp(stationCameras[0].eye, arrival);
      target.lerp(stationCameras[0].look, arrival);
    }
    position.x += pointerX * .10 * pointerWeight;
    position.y += -pointerY * .06 * pointerWeight + (mobile ? .12 : 0);
    target.y -= mobile ? .12 : 0;
    lens.position.copy(position);
    lens.lookAt(target);
    lens.fov = fov + (mobile ? 10 : 0);
    lens.updateProjectionMatrix();

    const showThreshold = journey < 0 && progress < .93;
    if (threshold.current?.visible !== showThreshold) {
      if (threshold.current) threshold.current.visible = showThreshold;
      scene.getObjectsByProperty('name', 'query-threshold-post').forEach(post => { post.visible = showThreshold; });
    }
    if (beam.current) {
      const point = journey >= 0 ? .29 + .71 * Math.min(1, journey / 6) : .008 + .282 * phase;
      path.getPointAt(point, beam.current.position);
      path.getTangentAt(point, tangent);
      beam.current.quaternion.setFromUnitVectors(forward, tangent);
    }
    if (followLight.current) followLight.current.position.set(target.x + 1.45, 3.5, target.z + 1.95);
    if (!ready.current) {
      ready.current = true;
      window.requestAnimationFrame(onReady);
    }
  });

  return (
    <>
      <color attach="background" args={[room]} />
      <fog attach="fog" args={[room, 11, 29]} />
      <hemisphereLight args={['#DECCFF', '#4F374C', 1.35]} />
      <directionalLight color="#FFF0E4" intensity={1.8} position={[-3.5, 5, 4.5]} />
      <directionalLight color="#B7A0FF" intensity={1.28} position={[4, 3, -6]} />
      <pointLight color="#A387D9" intensity={30} distance={12} decay={2} position={[3.25, 2.9, -5.0]} />
      <pointLight color="#FFDBB1" intensity={31} distance={8} decay={2} position={[.7, 2.6, -7.4]} />
      <pointLight ref={followLight} color="#F7DBC3" intensity={31} distance={8} decay={2} />
      <Architecture />
      <group ref={threshold}><Fins /></group>
      <Stations frame={frame} />
      <mesh geometry={channel}>
        <meshBasicMaterial color="#C1A0FF" toneMapped={false} />
      </mesh>
      <mesh geometry={glow}>
        <meshBasicMaterial color="#C1A0FF" transparent opacity={.18} depthWrite={false} toneMapped={false} />
      </mesh>
      <group ref={beam}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[.030, .29, 5, 8]} />
          <meshBasicMaterial color={token} toneMapped={false} />
        </mesh>
        <pointLight color="#BEA4FF" intensity={.45} distance={1.2} decay={2} position={[0, .09, 0]} />
      </group>
    </>
  );
}

export default function World(props: WorldProps) {
  return (
    <Canvas dpr={[1, 1.35]} frameloop="demand" camera={{ fov: 36, near: .05, far: 45 }}
      gl={{ antialias: true, alpha: false }}>
      <Suspense fallback={null}><Cinematography {...props} /></Suspense>
    </Canvas>
  );
}
