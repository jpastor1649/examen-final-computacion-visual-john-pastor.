/**
 * App.jsx — Escena 3D: Salón Barroco
 * Examen Final Computación Visual 2026-I
 *
 * Stack: React 18 + @react-three/fiber + @react-three/drei
 *
 * Checklist del examen:
 *  [x] Escena 3D completa (salón barroco)
 *  [x] Jerarquía de objetos 3D (Salon, Candelabro, Bailarin, Cortinas)
 *  [x] Transformaciones: traslación, rotación y escala en columnas y bailarines
 *  [x] Cámara interactiva: OrbitControls
 *  [x] Materiales PBR: meshStandardMaterial / meshPhysicalMaterial
 *  [x] Iluminación coherente: ambientLight + pointLights de velas
 *  [x] Animaciones: velas parpadeando, bailarines danzando
 *  [x] Interacción entre elementos: bailarines orbitan uno frente al otro
 *  [x] Interacción del usuario: botón velas on/off + slider velocidad
 */
import { useState, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, Stats } from '@react-three/drei'

import Salon     from './components/Salon.jsx'
import Candelabro from './components/Candelabro.jsx'
import Cortinas  from './components/Cortinas.jsx'
import Bailarines from './components/Bailarines.jsx'

// ---------------------------------------------------------------------------
// Panel de control (HTML superpuesto al canvas)
// ---------------------------------------------------------------------------
function PanelControles({ encendido, onToggleVelas, velocidad, onVelocidad }) {
  const estiloPanel = {
    position: 'absolute',
    bottom: '24px',
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'rgba(20,8,4,0.82)',
    border: '1px solid #c8a84b',
    borderRadius: '10px',
    padding: '14px 24px',
    color: '#f5e6c8',
    fontFamily: 'Georgia, serif',
    fontSize: '14px',
    display: 'flex',
    gap: '28px',
    alignItems: 'center',
    backdropFilter: 'blur(6px)',
    userSelect: 'none',
  }
  const estiloBoton = {
    background: encendido ? '#c8a84b' : '#3a1a1a',
    color: encendido ? '#1a0c04' : '#c8a84b',
    border: '1px solid #c8a84b',
    borderRadius: '6px',
    padding: '7px 18px',
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: '13px',
    letterSpacing: '0.04em',
    transition: 'all 0.2s',
  }

  return (
    <div style={estiloPanel}>
      {/* Botón: encender / apagar velas */}
      <button style={estiloBoton} onClick={onToggleVelas}>
        {encendido ? '🕯 Apagar velas' : '🕯 Encender velas'}
      </button>

      {/* Slider: velocidad de baile */}
      <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
        <span>Velocidad baile</span>
        <input
          type="range"
          min="0.1"
          max="3"
          step="0.1"
          value={velocidad}
          onChange={e => onVelocidad(parseFloat(e.target.value))}
          style={{ accentColor: '#c8a84b', width: '130px' }}
        />
        <span style={{ fontSize: '12px', color: '#c8a84b' }}>×{velocidad.toFixed(1)}</span>
      </label>

      {/* Instrucción de cámara */}
      <span style={{ color: '#a08040', fontSize: '12px' }}>
        Arrastrar: rotar · Scroll: zoom · Clic der: pan
      </span>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Escena Three.js (dentro del Canvas)
// ---------------------------------------------------------------------------
function Escena({ encendido, velocidad }) {
  return (
    <>
      {/* Iluminación ambiental tenue — atmósfera barroca nocturna */}
      <ambientLight intensity={0.12} color="#ffcc88" />

      {/* Luz de relleno suave desde el techo */}
      <directionalLight
        position={[0, 4.8, 0]}
        intensity={encendido ? 0.18 : 0.06}
        color="#ffe8c0"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Salon barroco */}
      <Salon />

      {/* Cortinas en la pared frontal */}
      <Cortinas />

      {/* Candelabros colgantes — traslación y escala para ubicar en el techo */}
      <Candelabro position={[-2.5, 4.7, -1.5]} velas={5} encendido={encendido} />
      <Candelabro position={[ 2.5, 4.7, -1.5]} velas={5} encendido={encendido} />
      <Candelabro position={[  0,  4.7,  1.5]} velas={6} encendido={encendido} />

      {/* Bailarines animados en el centro del salón */}
      <Bailarines velocidad={velocidad} />

      {/* Cámara interactiva — OrbitControls de drei */}
      <OrbitControls
        target={[0, 1.8, 0]}
        minDistance={2}
        maxDistance={14}
        maxPolarAngle={Math.PI * 0.78}
        enableDamping
        dampingFactor={0.07}
      />
    </>
  )
}

// ---------------------------------------------------------------------------
// Componente raíz
// ---------------------------------------------------------------------------
export default function App() {
  const [encendido, setEncendido] = useState(true)
  const [velocidad, setVelocidad] = useState(1.0)

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      {/* Título superpuesto */}
      <div style={{
        position: 'absolute',
        top: '18px',
        left: '50%',
        transform: 'translateX(-50%)',
        color: '#c8a84b',
        fontFamily: 'Georgia, serif',
        fontSize: '18px',
        letterSpacing: '0.12em',
        textShadow: '0 0 12px #7a5010',
        pointerEvents: 'none',
        zIndex: 10,
        whiteSpace: 'nowrap',
      }}>
        Salón Barroco — Computación Visual 2026-I
      </div>

      {/* Canvas Three.js */}
      <Canvas
        camera={{ position: [0, 2.8, 7.5], fov: 55, near: 0.1, far: 80 }}
        shadows
        gl={{ antialias: true, toneMappingExposure: 1.1 }}
      >
        <Suspense fallback={null}>
          <Escena encendido={encendido} velocidad={velocidad} />
        </Suspense>
      </Canvas>

      {/* Panel de controles HTML */}
      <PanelControles
        encendido={encendido}
        onToggleVelas={() => setEncendido(v => !v)}
        velocidad={velocidad}
        onVelocidad={setVelocidad}
      />
    </div>
  )
}
