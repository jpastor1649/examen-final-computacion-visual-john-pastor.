/**
 * Salon — estructura del salón barroco
 *
 * Jerarquía:
 *   <Salon>
 *     ├── suelo (plano de mármol)
 *     ├── techo
 *     ├── pared frontal + pared trasera + paredes laterales
 *     └── columnas (x6, simetría bilateral)
 *
 * Materiales PBR: meshStandardMaterial con metalness y roughness.
 */
import { useMemo } from 'react'

// Colores base del entorno barroco
const MARFIL    = '#f5f0e8'
const ORO_VIEJO = '#c8a84b'
const MARRON    = '#4a2c10'

function Columna({ posX }) {
  return (
    // Jerarquía: grupo columna = fuste + capitel + basa
    <group position={[posX, 0, 0]}>
      {/* Basa */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.4, 0.7]} />
        <meshStandardMaterial color={MARFIL} roughness={0.4} metalness={0.1} />
      </mesh>
      {/* Fuste cilíndrico */}
      <mesh position={[0, 2.4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.28, 0.32, 4, 16]} />
        <meshStandardMaterial color={MARFIL} roughness={0.35} metalness={0.05} />
      </mesh>
      {/* Capitel */}
      <mesh position={[0, 4.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.75, 0.35, 0.75]} />
        <meshStandardMaterial color={ORO_VIEJO} roughness={0.3} metalness={0.6} />
      </mesh>
    </group>
  )
}

export default function Salon() {
  // Seis columnas: tres a cada lado (z = -3, 0, 3)
  const posicionesColumnas = useMemo(() => [
    { posX: -5.5, posZ: -3.2 },
    { posX: -5.5, posZ:  0   },
    { posX: -5.5, posZ:  3.2 },
    { posX:  5.5, posZ: -3.2 },
    { posX:  5.5, posZ:  0   },
    { posX:  5.5, posZ:  3.2 },
  ], [])

  return (
    <group name="Salon">
      {/* Suelo de mármol — escala sobre eje Y para hacer fino el plano */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[14, 10]} />
        <meshStandardMaterial
          color="#d6cbb8"
          roughness={0.2}
          metalness={0.15}
        />
      </mesh>

      {/* Techo */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 5, 0]} receiveShadow>
        <planeGeometry args={[14, 10]} />
        <meshStandardMaterial color="#ece6d8" roughness={0.6} />
      </mesh>

      {/* Pared frontal (fondo de escena) */}
      <mesh position={[0, 2.5, -5]} receiveShadow>
        <planeGeometry args={[14, 5]} />
        <meshStandardMaterial color={MARFIL} roughness={0.55} />
      </mesh>

      {/* Pared trasera */}
      <mesh position={[0, 2.5, 5]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[14, 5]} />
        <meshStandardMaterial color={MARFIL} roughness={0.55} />
      </mesh>

      {/* Moldura dorada en pared frontal */}
      <mesh position={[0, 4.6, -4.95]}>
        <boxGeometry args={[13, 0.18, 0.06]} />
        <meshStandardMaterial color={ORO_VIEJO} roughness={0.25} metalness={0.7} />
      </mesh>
      <mesh position={[0, 0.25, -4.95]}>
        <boxGeometry args={[13, 0.18, 0.06]} />
        <meshStandardMaterial color={ORO_VIEJO} roughness={0.25} metalness={0.7} />
      </mesh>

      {/* Columnas */}
      {posicionesColumnas.map(({ posX, posZ }, i) => (
        <group key={i} position={[posX, 0, posZ]}>
          <Columna posX={0} />
        </group>
      ))}

      {/* Marco decorativo central en pared frontal */}
      <mesh position={[0, 2.5, -4.9]}>
        <boxGeometry args={[3.2, 2.2, 0.05]} />
        <meshStandardMaterial color={MARRON} roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh position={[0, 2.5, -4.88]}>
        <boxGeometry args={[2.9, 1.9, 0.05]} />
        <meshStandardMaterial color="#7a4520" roughness={0.4} />
      </mesh>
    </group>
  )
}
