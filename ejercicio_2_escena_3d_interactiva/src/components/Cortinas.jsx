/**
 * Cortinas — par de cortinas barrocas en la pared frontal
 *
 * Animación: ondulación sutil con Math.sin en useFrame.
 * Material: meshStandardMaterial con color rojo terciopelo, roughness alta.
 */
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

const TERCIOPELO = '#7b1a1a'
const ORO = '#c8a84b'

function Cortina({ ladoX }) {
  const meshRef = useRef()

  useFrame(({ clock }) => {
    if (meshRef.current) {
      // Ondulación muy sutil simulando tela
      meshRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 0.5) * 0.015 * ladoX
    }
  })

  return (
    <group position={[ladoX * 2.8, 2.5, -4.8]}>
      {/* Paño principal de la cortina */}
      <mesh ref={meshRef} castShadow receiveShadow>
        <planeGeometry args={[2.2, 4.8]} />
        <meshStandardMaterial
          color={TERCIOPELO}
          roughness={0.85}
          metalness={0.05}
          side={2}  /* THREE.DoubleSide */
        />
      </mesh>

      {/* Borla dorada en el lateral */}
      <mesh position={[ladoX * -0.8, -1.5, 0.05]}>
        <sphereGeometry args={[0.12, 10, 10]} />
        <meshStandardMaterial color={ORO} roughness={0.3} metalness={0.75} />
      </mesh>

      {/* Galería (barra) dorada en la parte superior */}
      <mesh position={[0, 2.5, 0.05]}>
        <cylinderGeometry args={[0.035, 0.035, 2.4, 10]} rotation={[0, 0, Math.PI / 2]} />
        <meshStandardMaterial color={ORO} roughness={0.25} metalness={0.8} />
      </mesh>
    </group>
  )
}

export default function Cortinas() {
  return (
    <group name="Cortinas">
      <Cortina ladoX={-1} />
      <Cortina ladoX={ 1} />
    </group>
  )
}
