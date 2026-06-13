/**
 * Bailarines — dos figuras humanoides simplificadas que danzan en el salón
 *
 * Cada bailarín es una jerarquía de objetos:
 *   <group> "Bailarin"
 *     ├── torso (caja)
 *     ├── cabeza (esfera)
 *     ├── brazo derecho + brazo izquierdo
 *     ├── pierna derecha + pierna izquierda
 *     └── vestido/falda (cono)
 *
 * Animaciones (useFrame):
 *   - Cada bailarín orbita alrededor del centro del salón (interacción entre elementos)
 *   - Oscilación del torso y brazos (movimiento de baile)
 *   - Las piernas se mueven en contrafase (paso de baile)
 *
 * Props:
 *   fase        — desfase de fase para que los dos bailarines estén desfasados
 *   velocidad   — multiplicador de velocidad (controlable por el usuario)
 *   colorVestido
 *   colorPiel
 */
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

function Bailarin({ fase = 0, velocidad = 1, colorVestido = '#8b1a4a', colorPiel = '#f0c8a0' }) {
  const grupoRef    = useRef()  // grupo raíz — controla la órbita
  const torsoRef    = useRef()
  const brazoDRef   = useRef()
  const brazoIRef   = useRef()
  const piernaDRef  = useRef()
  const piernaIRef  = useRef()

  const RADIO_ORBITA = 1.5

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * velocidad

    // — Órbita alrededor del centro —
    if (grupoRef.current) {
      const angulo = t * 0.4 + fase
      grupoRef.current.position.x = Math.cos(angulo) * RADIO_ORBITA
      grupoRef.current.position.z = Math.sin(angulo) * RADIO_ORBITA
      // Bailarín mira hacia el centro (siempre hacia adentro)
      grupoRef.current.rotation.y = -angulo + Math.PI / 2
    }

    // — Movimiento del torso (leve vaivén lateral) —
    if (torsoRef.current) {
      torsoRef.current.rotation.z = Math.sin(t * 1.8 + fase) * 0.08
    }

    // — Brazos: oscilación alternada —
    if (brazoDRef.current) {
      brazoDRef.current.rotation.x = Math.sin(t * 2.0 + fase) * 0.45
    }
    if (brazoIRef.current) {
      brazoIRef.current.rotation.x = -Math.sin(t * 2.0 + fase) * 0.45
    }

    // — Piernas: contrafase para simular paso —
    if (piernaDRef.current) {
      piernaDRef.current.rotation.x = Math.sin(t * 2.0 + fase) * 0.35
    }
    if (piernaIRef.current) {
      piernaIRef.current.rotation.x = -Math.sin(t * 2.0 + fase) * 0.35
    }
  })

  return (
    <group ref={grupoRef} name="Bailarin" position={[RADIO_ORBITA, 0, 0]}>
      {/* Torso — nodo raíz del cuerpo */}
      <group ref={torsoRef} position={[0, 1.1, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.35, 0.55, 0.22]} />
          <meshStandardMaterial color={colorVestido} roughness={0.7} metalness={0.05} />
        </mesh>

        {/* Cabeza */}
        <mesh position={[0, 0.45, 0]} castShadow>
          <sphereGeometry args={[0.18, 14, 14]} />
          <meshStandardMaterial color={colorPiel} roughness={0.65} metalness={0} />
        </mesh>

        {/* Brazo derecho */}
        <group ref={brazoDRef} position={[0.28, 0.1, 0]}>
          <mesh position={[0.12, -0.15, 0]} castShadow>
            <boxGeometry args={[0.1, 0.38, 0.1]} />
            <meshStandardMaterial color={colorVestido} roughness={0.7} />
          </mesh>
        </group>

        {/* Brazo izquierdo */}
        <group ref={brazoIRef} position={[-0.28, 0.1, 0]}>
          <mesh position={[-0.12, -0.15, 0]} castShadow>
            <boxGeometry args={[0.1, 0.38, 0.1]} />
            <meshStandardMaterial color={colorVestido} roughness={0.7} />
          </mesh>
        </group>
      </group>

      {/* Falda/vestido (cono debajo del torso) */}
      <mesh position={[0, 0.62, 0]} castShadow>
        <coneGeometry args={[0.38, 0.9, 14]} />
        <meshStandardMaterial color={colorVestido} roughness={0.75} metalness={0.05} />
      </mesh>

      {/* Pierna derecha */}
      <group ref={piernaDRef} position={[0.1, 0.35, 0]}>
        <mesh position={[0, -0.28, 0]} castShadow>
          <cylinderGeometry args={[0.065, 0.055, 0.5, 10]} />
          <meshStandardMaterial color={colorPiel} roughness={0.6} />
        </mesh>
      </group>

      {/* Pierna izquierda */}
      <group ref={piernaIRef} position={[-0.1, 0.35, 0]}>
        <mesh position={[0, -0.28, 0]} castShadow>
          <cylinderGeometry args={[0.065, 0.055, 0.5, 10]} />
          <meshStandardMaterial color={colorPiel} roughness={0.6} />
        </mesh>
      </group>
    </group>
  )
}

export default function Bailarines({ velocidad = 1 }) {
  return (
    <group name="Bailarines" position={[0, 0, 0]}>
      {/* Bailarín 1 — vestido carmesí, desfase 0 */}
      <Bailarin
        fase={0}
        velocidad={velocidad}
        colorVestido="#8b1a4a"
        colorPiel="#f0c8a0"
      />
      {/* Bailarín 2 — vestido azul noche, desfase π (frente al 1) */}
      <Bailarin
        fase={Math.PI}
        velocidad={velocidad}
        colorVestido="#1a2e6e"
        colorPiel="#d4a878"
      />
    </group>
  )
}
