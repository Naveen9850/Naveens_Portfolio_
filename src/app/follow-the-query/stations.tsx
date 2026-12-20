'use client';

import { useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Suspense, useEffect, useRef, useState, type RefObject } from 'react';
import { MathUtils, SRGBColorSpace, type Group } from 'three';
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

function BookingSeats({ frame }: { frame: RefObject<OpeningFrame> }) {
  const hinges = useRef<Group[]>([]);
  useFrame(() => {
    hinges.current.forEach((seat, i) => {
      seat.rotation.x = MathUtils.lerp(-.95, .07, MathUtils.smoothstep(frame.current.journey, 4.38 + i * .08, 4.86 + i * .08));
    });
  });
  return (
    <group position={[.3, 0, stationDepth(5) + 1.3]}>
      {[-1, 1].map((side, index) => (
        <group key={side} position={[side * 1.12, 0, 0]}>
          <mesh position={[0, .45, -.15]}>
            <boxGeometry args={[.47, .84, .15]} /><meshStandardMaterial color={pewter} roughness={.5} />
          </mesh>
          <group position={[0, .39, -.06]} ref={seat => { if (seat) hinges.current[index] = seat; }}>
            <mesh position={[0, 0, .21]}>
              <boxGeometry args={[.48, .09, .48]} /><meshStandardMaterial color={bone} roughness={.63} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

function InferenceAperture({ frame }: { frame: RefObject<OpeningFrame> }) {
  const pass = useRef<Group>(null);
  useFrame(() => {
    if (pass.current) pass.current.position.y = .94 + MathUtils.smoothstep(frame.current.journey, 5.28, 6.06) * 1.18;
  });
  return (
    <group position={[.3, 0, stationDepth(6) + .63]}>
      {[-1, 1].map(side => (
        <mesh key={side} position={[side * 1.77, 1.28, 0]} rotation={[0, side * -.3, side * .13]}>
          <boxGeometry args={[.08, 2.41, .22]} /><meshStandardMaterial color={violet} metalness={.42} roughness={.37} />
        </mesh>
      ))}
      <group ref={pass}>
        <mesh position={[0, 0, .015]}><boxGeometry args={[3.36, .009, .01]} /><meshBasicMaterial color={tracer} transparent opacity={.72} /></mesh>
      </group>
    </group>
  );
}

function Surface({ index, image }: { index: number; image: string }) {
  const terminal = useRef<Group>(null);
  useFrame(({ size }) => {
    terminal.current?.scale.setScalar(size.width / size.height < .64 ? .83 : 1);
  });
  return (
    <group ref={terminal} position={[.32, 1.42, stationDepth(index)]}>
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
      if (frame.current.journey < 2.8) return;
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
      {projectTextures && screens.map((image, index) => <Surface key={image} index={index + 4} image={image} />)}
      <BookingSeats frame={frame} />
      <InferenceAperture frame={frame} />
      {[7, 8, 9].map(index => (
        <group key={index} position={[index % 2 ? .65 : -.54, .96, stationDepth(index)]}>
          <mesh rotation={[0, index % 2 ? -.24 : .19, .16]}>
            <boxGeometry args={[.38, 1.82, .52]} /><meshStandardMaterial color={pewter} metalness={.45} roughness={.33} />
          </mesh>
          <mesh position={[0, .55, .27]}><boxGeometry args={[.25, .03, .03]} /><meshBasicMaterial color={tracer} /></mesh>
        </group>
      ))}
      <group position={[.54, .54, stationDepth(10)]} rotation={[0, -.23, 0]}>
        {[0, 1, 2].map(index => (
          <mesh key={index} position={[index * .17, index * .13, -index * .21]} rotation={[.28, 0, 0]}>
            <boxGeometry args={[1.45, .61, .09]} /><meshStandardMaterial color={index === 0 ? bone : violet} roughness={.68} />
          </mesh>
        ))}
      </group>
      <group position={[-.25, 0, stationDepth(11)]}>
        <mesh position={[0, .29, 0]}>
          <boxGeometry args={[1.46, .58, .81]} /><meshStandardMaterial color={ink} metalness={.42} roughness={.38} />
        </mesh>
        <mesh position={[0, .61, 0]} rotation={[.15, 0, 0]}>
          <boxGeometry args={[1.3, .12, .65]} /><meshStandardMaterial color={bone} metalness={.36} roughness={.39} />
        </mesh>
        <mesh position={[0, .07, .407]}>
          <boxGeometry args={[.13, .06, .018]} /><meshBasicMaterial color={tracer} />
        </mesh>
      </group>
    </>
  );
}
