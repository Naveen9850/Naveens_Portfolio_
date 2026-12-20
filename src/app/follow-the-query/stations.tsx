'use client';

import { useTexture } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { CanvasTexture, MathUtils, SRGBColorSpace, type Group } from 'three';
import { portfolioSkillGroups } from '@/content/profile';
import { skillEvent } from './interactions';
import { queryFrameEvent, type OpeningFrame } from './opening';
import { focusProjectEvent } from './project-gallery';

export const stationDepth = (index: number) => -10 - 5.5 * index;
const bone = '#E2D6C5';
const violet = '#8876AF';
const pewter = '#716782';
const ink = '#383046';
const tracer = '#D9BCFF';

function Milestone({ index, height }: { index: number; height: number }) {
  return (
    <group position={[(index - 1) * 1.33 + .05, 0, stationDepth(1) - index * .48]} rotation={[0, -.09, 0]}>
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[1.1, height, .85]} />
        <meshStandardMaterial color={violet} metalness={.34} roughness={.29} />
      </mesh>
      <mesh position={[0, height + .035, 0]}>
        <boxGeometry args={[1.06, .07, .82]} />
        <meshStandardMaterial color={bone} roughness={.42} />
      </mesh>
      <mesh position={[0, height * .56, .429]}>
        <planeGeometry args={[.031, height * .65]} /><meshBasicMaterial color={tracer} toneMapped={false} />
      </mesh>
    </group>
  );
}

function SkillSystem() {
  const [selected, setSelected] = useState(0);
  const footprint = useRef<Group>(null);
  const system = useRef<Group>(null);
  const labels = useRef<(Group | null)[]>([]);
  const invalidate = useThree(state => state.invalidate);
  const textures = useMemo(() => portfolioSkillGroups.map(({ stationLabel }) => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const context = canvas.getContext('2d');
    if (context) {
      context.fillStyle = '#21182e';
      context.fillRect(0, 0, 256, 64);
      context.strokeStyle = '#9d82c0';
      context.lineWidth = 4;
      context.strokeRect(2, 2, 252, 60);
      context.font = 'bold 30px sans-serif';
      context.fillStyle = '#f1e6d9';
      context.textBaseline = 'middle';
      context.textAlign = 'center';
      context.fillText(stationLabel, 128, 34, 233);
    }
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }), []);
  useFrame(({ size }, delta) => {
    footprint.current?.scale.setScalar(size.width / size.height < .86 ? .68 : 1);
    if (!system.current) return;
    const wanted = -selected * Math.PI / 3;
    const current = system.current.rotation.z;
    const offset = Math.atan2(Math.sin(wanted - current), Math.cos(wanted - current));
    const angle = Math.abs(offset) < .002 ? wanted : MathUtils.damp(current, current + offset, 9, Math.min(delta, .08));
    system.current.rotation.z = angle;
    labels.current.forEach((label, index) => {
      if (label) label.rotation.z = -angle - index * Math.PI / 3 - Math.PI / 6;
    });
    if (Math.abs(offset) >= .002) invalidate();
  });
  useEffect(() => {
    const select = (event: Event) => {
      setSelected((event as CustomEvent<number>).detail);
      invalidate();
    };
    window.addEventListener(skillEvent, select);
    return () => window.removeEventListener(skillEvent, select);
  }, [invalidate]);
  useEffect(() => () => textures.forEach(texture => texture.dispose()), [textures]);
  return (
    <group ref={footprint} position={[-1.15, 1.59, stationDepth(2)]}>
      <mesh position={[0, 0, -.32]}>
        <circleGeometry args={[1.74, 64]} /><meshStandardMaterial color={ink} roughness={.45} metalness={.22} />
      </mesh>
      <mesh position={[0, 0, -.3]}>
        <ringGeometry args={[1.67, 1.7, 64]} /><meshBasicMaterial color={violet} />
      </mesh>
      <group ref={system}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[.39, .48, .39, 24]} />
          <meshStandardMaterial color={bone} metalness={.28} roughness={.35} />
        </mesh>
        {textures.map((texture, index) => {
          const angle = index * Math.PI / 3 + Math.PI / 6;
          const active = selected === index;
          return <group key={portfolioSkillGroups[index].id} rotation={[0, 0, angle]}>
            <mesh position={[.8, 0, 0]}>
              <boxGeometry args={[1.1, .052, .052]} />
              <meshStandardMaterial color={active ? tracer : pewter} emissive={active ? tracer : ink} emissiveIntensity={active ? 1.14 : .12} />
            </mesh>
            <group ref={label => { labels.current[index] = label; }} position={[1.46, 0, .09]} rotation={[0, 0, -angle]}>
              <mesh><planeGeometry args={[.86, .215]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>
              {active && <mesh position={[0, -.139, .005]}><planeGeometry args={[.8, .024]} /><meshBasicMaterial color={tracer} /></mesh>}
            </group>
          </group>;
        })}
      </group>
    </group>
  );
}

function Artwork({ image, index }: { image: string; index: number }) {
  const texture = useTexture(image, loaded => {
    if (Array.isArray(loaded)) return;
    loaded.colorSpace = SRGBColorSpace;
    loaded.needsUpdate = true;
  });
  return <mesh name="query-project-screen" userData={{ index }} position={[0, .01, .113]}><planeGeometry args={[2.86, 1.45]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>;
}

function Surface({ index, image, active }: { index: number; image: string; active: boolean }) {
  return (
    <group position={[(index - 1) * 2.65, 1.63 - index * .13, -index * .52]} rotation={[0, (1 - index) * .18, 0]} scale={.8}>
      <mesh position={[0, -.98, -.26]}>
        <boxGeometry args={[1.12, .88, .42]} /><meshStandardMaterial color={ink} metalness={.28} roughness={.5} />
      </mesh>
      <mesh>
        <boxGeometry args={[3.01, 1.63, .22]} />
        <meshStandardMaterial color={violet} emissive={tracer} emissiveIntensity={active ? .34 : .035} metalness={.28} roughness={.4} />
      </mesh>
      <Artwork image={image} index={index} />
    </group>
  );
}

const screens = [
  '/media/law-chat.webp', '/media/evently-confirmation.webp', '/media/plantx-detection.webp',
];

function ProjectScreens() {
  const { gl } = useThree();
  const group = useRef<Group>(null);
  const [active, setActive] = useState(0);
  useFrame(({ size }) => group.current?.scale.setScalar(size.width / size.height < .86 ? .55 : .85));
  useEffect(() => {
    const stage = gl.domElement.closest<HTMLElement>('.query-stage');
    if (!stage) return;
    stage.dataset.screens = 'ready';
    const focus = (event: Event) => setActive((event as CustomEvent<number>).detail);
    window.addEventListener(focusProjectEvent, focus);
    return () => {
      delete stage.dataset.screens;
      window.removeEventListener(focusProjectEvent, focus);
    };
  }, [gl]);
  return <group position={[0, 0, stationDepth(3)]} ref={group}>
    {screens.map((image, index) => <Surface key={image} index={index} image={image} active={index === active} />)}
  </group>;
}

function StationScene({ frame, index, children }: { frame: RefObject<OpeningFrame>; index: number; children: ReactNode }) {
  const station = useRef<Group>(null);
  useFrame(() => {
    const { journey, progress } = frame.current;
    if (station.current) {
      station.current.visible = journey < 0 ? index === 0 && progress > .65 : Math.abs(journey - index) < .72;
    }
  });
  return <group ref={station} visible={false}>{children}</group>;
}

export function Stations({ frame }: { frame: RefObject<OpeningFrame> }) {
  const [projectTextures, setProjectTextures] = useState(false);
  useEffect(() => {
    const approach = () => {
      if (Math.abs(frame.current.journey - 3) > .95) return;
      setProjectTextures(true);
      window.removeEventListener(queryFrameEvent, approach);
    };
    window.addEventListener(queryFrameEvent, approach);
    approach();
    return () => window.removeEventListener(queryFrameEvent, approach);
  }, [frame]);
  return (
    <>
      <StationScene frame={frame} index={0}><group position={[1.55, 0, stationDepth(0)]} rotation={[0, -.32, 0]}>
        <mesh position={[0, .09, 0]}><boxGeometry args={[1.78, .18, 1.08]} />
          <meshStandardMaterial color={ink} metalness={.53} roughness={.35} /></mesh>
        {[-.55, .55].map(x => <mesh key={x} position={[x, 1.44, 0]} rotation={[0, 0, x * -.13]}>
          <boxGeometry args={[.37, 2.53, .53]} /><meshStandardMaterial color={violet} metalness={.44} roughness={.3} />
        </mesh>)}
        <group position={[0, 1.48, .16]} rotation={[0, .18, Math.PI / 4]}>
          <mesh><boxGeometry args={[.63, .63, .63]} /><meshStandardMaterial color={bone} metalness={.18} roughness={.34} /></mesh>
          <mesh position={[0, 0, .33]}><planeGeometry args={[.46, .46]} /><meshStandardMaterial color={violet} emissive={tracer} emissiveIntensity={.67} /></mesh>
        </group>
        <pointLight position={[0, 1.47, .68]} color={tracer} intensity={5} distance={2.8} />
      </group></StationScene>
      <StationScene frame={frame} index={1}>{[.56, .86, 1.24].map((height, index) => <Milestone key={height} index={index} height={height} />)}</StationScene>
      <StationScene frame={frame} index={2}><SkillSystem /></StationScene>
      <StationScene frame={frame} index={3}>
        {projectTextures && <Suspense fallback={null}><ProjectScreens /></Suspense>}
      </StationScene>
      <StationScene frame={frame} index={4}><group position={[1.25, 0, stationDepth(4)]} rotation={[0, -.24, 0]} scale={.81}>
        <mesh position={[0, 1.45, -.18]}>
          <boxGeometry args={[.3, 2.9, .36]} /><meshStandardMaterial color={pewter} metalness={.45} roughness={.34} />
        </mesh>
        <mesh position={[0, 1.38, .055]}>
          <cylinderGeometry args={[.017, .017, 2.76, 12]} /><meshBasicMaterial color={tracer} toneMapped={false} />
        </mesh>
        {[2.58, 1.88, 1.18, .48].map((height, index) => <group key={height} position={[0, height, .08]}>
          <mesh><sphereGeometry args={[.084, 16, 12]} /><meshStandardMaterial color={bone} emissive={tracer} emissiveIntensity={.75} /></mesh>
          <mesh position={[index % 2 ? -.55 : .55, 0, -.06]}>
            <boxGeometry args={[.96, .22, .21]} /><meshStandardMaterial color={index === 0 ? bone : violet} metalness={.28} roughness={.35} />
          </mesh>
        </group>)}
      </group></StationScene>
      <StationScene frame={frame} index={5}><group position={[.22, 1.69, stationDepth(5)]} rotation={[0, -.14, 0]} scale={.85}>
        <mesh position={[0, .12, -.23]}>
          <boxGeometry args={[5.18, 2.5, .24]} /><meshStandardMaterial color={ink} roughness={.44} metalness={.24} />
        </mesh>
        {[-1.55, 0, 1.55].map(x => <group key={x} position={[x, .2, 0]}>
          <mesh><boxGeometry args={[1.32, 1.64, .22]} /><meshStandardMaterial color={violet} roughness={.36} metalness={.48} /></mesh>
          <mesh position={[0, 0, .12]}><boxGeometry args={[1.11, 1.42, .05]} /><meshStandardMaterial color={bone} roughness={.55} /></mesh>
          <mesh position={[0, .22, .155]}><ringGeometry args={[.2, .245, 32]} /><meshBasicMaterial color={ink} /></mesh>
          {[-.18, -.34, -.47].map(y => <mesh key={y} position={[0, y, .155]}>
            <planeGeometry args={[.7, .025]} /><meshBasicMaterial color={violet} />
          </mesh>)}
        </group>)}
      </group></StationScene>
      <StationScene frame={frame} index={6}><group position={[0, 0, stationDepth(6)]} scale={.84}>
        <mesh position={[0, .78, -.22]}>
          <boxGeometry args={[.29, 1.56, .42]} /><meshStandardMaterial color={ink} metalness={.48} roughness={.31} />
        </mesh>
        <mesh position={[0, .72, .035]}>
          <cylinderGeometry args={[.015, .015, 1.44, 12]} /><meshBasicMaterial color={tracer} toneMapped={false} />
        </mesh>
        <group position={[0, 1.65, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.79, .79, .45, 48]} />
            <meshStandardMaterial color={violet} metalness={.55} roughness={.31} /></mesh>
          <mesh position={[0, 0, .24]}><torusGeometry args={[.58, .04, 12, 48]} />
            <meshStandardMaterial color={bone} emissive={tracer} emissiveIntensity={1.7} /></mesh>
          <mesh position={[0, 0, .247]}><circleGeometry args={[.49, 48]} /><meshBasicMaterial color={ink} /></mesh>
          {[-.18, .18].map(x => <mesh key={x} position={[x, .06, .25]}>
            <planeGeometry args={[.075, .29]} /><meshBasicMaterial color={tracer} toneMapped={false} />
          </mesh>)}
          <pointLight position={[0, 0, .57]} color={tracer} intensity={10} distance={4.5} />
        </group>
      </group></StationScene>
    </>
  );
}
