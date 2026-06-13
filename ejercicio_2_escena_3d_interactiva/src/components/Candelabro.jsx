/**
 * Candelabro — jerarquía de objetos 3D
 *
 * Estructura:
 *   <group> "Candelabro"
 *     ├── base (cilindro achatado)
 *     ├── fuste central (cilindro delgado)
 *     ├── brazos (x5, distribuidos radialmente)
 *     │     └── cada brazo: tubo + vela + llama
 *     └── decoración dorada
 *
 * Animaciones (useFrame):
 *   - El grupo completo oscila (wobble) suavemente
 *   - La intensidad de cada pointLight parpadea (flickering)
 *
 * Props:
 *   position     — [x,y,z] del candelabro
 *   velas        — número de velas (default 5)
 *   encendido    — booleano; si false, las luces se apagan
 */
import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const ORO = '#c8a84b'
const CERA = '#f5e6c8'

function Vela({ angulo, radio, encendido }) {
  const luzRef = useRef()
  const llamaRef = useRef()

  // Posición del brazo en coordenadas polares
  const x = Math.cos(angulo) * radio
  const z = Math.sin(angulo) * radio

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    // Parpadeo: variación de intensidad con ruido pseudo-aleatorio
    if (luzRef.current) {
      const ruido = Math.sin(t * 7.3 + angulo * 3.1) * 0.15
                  + Math.sin(t * 13.7 + angulo) * 0.08
      luzRef.current.intensity = encendido ? Math.max(0.4, 1.0 + ruido) : 0
    }
    // Llama: escala y traslación sutil
    if (llamaRef.current) {
      const s = 1 + Math.sin(t * 8.5 + angulo * 2) * 0.08
      llamaRef.current.scale.set(s * 0.9, s, s * 0.9)
    }
  })

  return (
    <group position={[x, 0, z]}>
      {/* Brazo horizontal */}
      <mesh position={[x * 0.35, 0.3, z * 0.35]} rotation={[0, angulo, Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.025, radio * 0.8, 8]} />
        <meshStandardMaterial color={ORO} roughness={0.3} metalness={0.8} />
      </mesh>

      {/* Vela de cera */}
      <mesh position={[0, 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.05, 0.5, 10]} />
        <meshStandardMaterial color={CERA} roughness={0.85} metalness={0} />
      </mesh>

      {/* Platillo base de la vela */}
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.09, 0.08, 0.04, 10]} />
        <meshStandardMaterial color={ORO} roughness={0.25} metalness={0.75} />
      </mesh>

      {/* Llama (cono naranja/amarillo emisivo) */}
      <mesh ref={llamaRef} position={[0, 0.88, 0]}>
        <coneGeometry args={[0.028, 0.12, 8]} />
        <meshStandardMaterial
          color="#ffaa00"
          emissive="#ff6600"
          emissiveIntensity={encendido ? 2.5 : 0}
          roughness={0.1}
        />
      </mesh>

      {/* Punto de luz de la vela */}
      <pointLight
        ref={luzRef}
        position={[0, 1.0, 0]}
        color="#ffaa44"
        intensity={encendido ? 1.0 : 0}
        distance={6}
        decay={2}
        castShadow={false}
      />
    </group>
  )
}

export default function Candelabro({ position = [0, 0, 0], velas = 5, encendido = true }) {
  const grupoRef = useRef()

  const angulos = useMemo(
    () => Array.from({ length: velas }, (_, i) => (i / velas) * Math.PI * 2),
    [velas]
  )

  useFrame(({ clock }) => {
    if (grupoRef.current) {
      const t = clock.getElapsedTime()
      // Oscilación suave del candelabro completo
      grupoRef.current.rotation.z = Math.sin(t * 0.4) * 0.015
      grupoRef.current.rotation.x = Math.cos(t * 0.3) * 0.01
    }
  })

  return (
    <group ref={grupoRef} position={position} name="Candelabro">
      {/* Base superior del candelabro — colgado del techo (y crece hacia abajo) */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.1, 0.2, 16]} />
        <meshStandardMaterial color={ORO} roughness={0.2} metalness={0.85} />
      </mesh>

      {/* Fuste central — escala negativa en Y para colgar */}
      <mesh position={[0, -0.7, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 1.2, 12]} />
        <meshStandardMaterial color={ORO} roughness={0.3} metalness={0.8} />
      </mesh>

      {/* Aro decorativo */}
      <mesh position={[0, -1.35, 0]}>
        <torusGeometry args={[0.32, 0.025, 8, 32]} />
        <meshStandardMaterial color={ORO} roughness={0.25} metalness={0.85} />
      </mesh>

      {/* Velas distribuidas en el aro */}
      <group position={[0, -1.35, 0]}>
        {angulos.map((ang, i) => (
          <Vela key={i} angulo={ang} radio={0.32} encendido={encendido} />
        ))}
      </group>

      {/* Esfera decorativa inferior */}
      <mesh position={[0, -1.72, 0]}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshStandardMaterial color={ORO} roughness={0.2} metalness={0.9} />
      </mesh>
    </group>
  )
}
