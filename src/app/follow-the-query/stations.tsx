'use client';

import { useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Suspense, useEffect, useRef, useState, type RefObject } from 'react';
import { SRGBColorSpace, type Group } from 'three';
import { skillEvent } from './interactions';
import { queryFrameEvent, type OpeningFrame } from './opening';

export const stationDepth = (index: number) => -10 - 5.5 * index;
const bone = '#E2D6C5';
const violet = '#8876AF';
const pewter = '#716782';
const ink = '#383046';
const tracer = '#D9BCFF';

function Milestone({ index, height }: { index: number; height: number }) {
  return (
    <group position={[index % 2 === 0 ? .65 : -.48, 0, stationDepth(index)]} rotation={[0, index % 2 === 0 ? -.26 : .24, 0]}>
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[.69, .92, height, 6]} />
        <meshStandardMaterial color={violet} metalness={.35} roughness={.46} />
      </mesh>
      <mesh position={[0, height + .035, 0]}>
        <cylinderGeometry args={[.64, .68, .07, 6]} />
        <meshStandardMaterial color={bone} roughness={.66} />
      </mesh>
    </group>
  );
}

function SkillSystem() {
  const [selected, setSelected] = useState(0);
  const system = useRef<Group>(null);
  useFrame(({ size }) => {
    system.current?.scale.setScalar(size.width / size.height < .64 ? .61 : 1);
  });
  useEffect(() => {
    const select = (event: Event) => setSelected((event as CustomEvent<number>).detail);
    window.addEventListener(skillEvent, select);
    return () => window.removeEventListener(skillEvent, select);
  }, []);
  return (
    <group ref={system} position={[0, 1.35, stationDepth(3)]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[.4, .49, .39, 6]} />
        <meshStandardMaterial color={bone} metalness={.18} roughness={.40} />
      </mesh>
      {Array.from({ length: 6 }, (_, index) => {
        const angle = index * Math.PI / 3 + Math.PI / 6;
        const active = selected === index;
        return (
          <group key={index} rotation={[0, 0, angle]}>
            <mesh position={[.85, 0, 0]}>
              <boxGeometry args={[1.17, .043, .043]} />
              <meshStandardMaterial color={active ? tracer : pewter} emissive={active ? tracer : ink} emissiveIntensity={active ? .8 : .1} />
            </mesh>
            <mesh position={[1.48, 0, .035]} scale={active ? 1.15 : 1}>
              <boxGeometry args={[.45, .24, .30]} />
              <meshStandardMaterial color={active ? bone : violet} emissive={active ? tracer : ink} emissiveIntensity={active ? .55 : .06} roughness={.4} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function Artwork({ image }: { image: string }) {
  const texture = useTexture(image, loaded => {
    if (Array.isArray(loaded)) return;
    loaded.colorSpace = SRGBColorSpace;
    loaded.needsUpdate = true;
  });
  return <mesh position={[0, .01, .113]}><planeGeometry args={[2.86, 1.45]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>;
}

function Surface({ index, image }: { index: number; image: string }) {
  const terminal = useRef<Group>(null);
  useFrame(({ size }) => {
    terminal.current?.scale.setScalar(size.width / size.height < .64 ? .83 : 1);
  });
  return (
    <group ref={terminal} position={[(index - 1) * 2.8, 1.63 - index * .13, stationDepth(3) - index * .72]} rotation={[0, (1 - index) * .28, 0]}>
      <mesh position={[0, -.98, -.26]}>
        <boxGeometry args={[1.12, .88, .42]} /><meshStandardMaterial color={ink} metalness={.28} roughness={.5} />
      </mesh>
      <mesh>
        <boxGeometry args={[3.01, 1.63, .22]} /><meshStandardMaterial color={violet} metalness={.28} roughness={.4} />
      </mesh>
      <Suspense fallback={null}><Artwork image={image} /></Suspense>
    </group>
  );
}

const screens = [
  '/media/law-chat.webp', '/media/evently-confirmation.webp', '/media/plantx-detection.webp',
];

export function Stations({ frame }: { frame: RefObject<OpeningFrame> }) {
  const [projectTextures, setProjectTextures] = useState(false);
  useEffect(() => {
    const approach = () => {
      if (frame.current.journey < 2.1) return;
      setProjectTextures(true);
      window.removeEventListener(queryFrameEvent, approach);
    };
    window.addEventListener(queryFrameEvent, approach);
    approach();
    return () => window.removeEventListener(queryFrameEvent, approach);
  }, [frame]);
  return (
    <>
      {[.56, .86, 1.24].map((height, index) => <Milestone key={height} index={index} height={height} />)}
      <SkillSystem />
      {projectTextures && screens.map((image, index) => <Surface key={image} index={index} image={image} />)}
      <group position={[1.35, 0, stationDepth(4)]} rotation={[0, -.24, 0]}>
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
      </group>
      <group position={[.22, 1.75, stationDepth(5)]} rotation={[0, -.14, 0]}>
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
      </group>
      <group position={[0, 0, stationDepth(6)]}>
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
      </group>
    </>
  );
}

