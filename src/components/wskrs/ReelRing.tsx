import { Canvas, useFrame } from "@react-three/fiber";
import { Edges, useTexture } from "@react-three/drei";
import { Fragment, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const FRAME_ASPECT = 2.65 / 1.65;
const FRAME_W = 2.65;
const RADIUS = 3.55;

function coverFit(tex: THREE.Texture) {
  const img = tex.image as { width: number; height: number };
  const ia = img.width / img.height;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  if (ia > FRAME_ASPECT) {
    tex.repeat.set(FRAME_ASPECT / ia, 1);
    tex.offset.set((1 - FRAME_ASPECT / ia) / 2, 0);
  } else {
    tex.repeat.set(1, ia / FRAME_ASPECT);
    tex.offset.set(0, (1 - ia / FRAME_ASPECT) / 2);
  }
  tex.needsUpdate = true;
}

function Ring({ urls, turn }: { urls: string[]; turn: number }) {
  const textures = useTexture(urls);
  const group = useRef<THREE.Group>(null);
  const mats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const pointer = useRef({ x: 0, y: 0 });
  const n = urls.length;
  const angles = useMemo(() => urls.map((_, i) => (i / n) * Math.PI * 2), [urls, n]);

  useEffect(() => {
    textures.forEach(coverFit);
  }, [textures]);

  useEffect(() => {
    const on = (e: PointerEvent) => {
      pointer.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      };
    };
    window.addEventListener("pointermove", on, { passive: true });
    return () => window.removeEventListener("pointermove", on);
  }, []);

  useFrame(({ camera, size }, dt) => {
    camera.position.z = size.width < 600 ? 10.6 : size.width < 960 ? 9.2 : 8.2;
    const g = group.current;
    if (!g) return;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, (-turn * Math.PI * 2) / n, 5, dt);
    g.rotation.x += (pointer.current.y * 0.08 - g.rotation.x) * 0.05;
    g.position.x += (-pointer.current.x * 0.25 - g.position.x) * 0.05;
    angles.forEach((a, i) => {
      const m = mats.current[i];
      if (!m) return;
      const facing = Math.cos(a + g.rotation.y);
      m.opacity = 0.45 + (facing + 1) * 0.275;
      g.children[i]?.scale.setScalar(0.88 + Math.max(0, facing) * 0.16);
    });
  });

  return (
    <group ref={group} position={[0, 0.32, 0]}>
      {textures.map((tex, i) => {
        const a = angles[i]!;
        return (
          <Fragment key={urls[i]}>
            <mesh position={[Math.sin(a) * RADIUS, 0, Math.cos(a) * RADIUS]} rotation={[0, a, 0]}>
              <planeGeometry args={[FRAME_W, FRAME_W / FRAME_ASPECT]} />
              <meshBasicMaterial
                ref={(m) => {
                  mats.current[i] = m;
                }}
                transparent
                side={THREE.DoubleSide}
                map={tex}
                toneMapped={false}
              />
              <Edges color="#e85d24" transparent opacity={0.45} />
            </mesh>
          </Fragment>
        );
      })}
    </group>
  );
}

export default function ReelRing({ urls, turn }: { urls: string[]; turn: number }) {
  return (
    <Canvas
      className="absolute inset-0"
      dpr={[1, 1.75]}
      camera={{
        position: [0, 0, 8.2],
        fov: 42,
      }}
      gl={{ antialias: true, alpha: true }}
    >
      <Ring urls={urls} turn={turn} />
    </Canvas>
  );
}
