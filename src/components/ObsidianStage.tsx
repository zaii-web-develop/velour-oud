import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const OBSIDIAN_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying float vElevation;
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float waveA = sin(pos.x * 1.15 + uTime * 0.45 + uScroll * 3.2) * 0.22;
    float waveB = cos(pos.y * 1.45 - uTime * 0.35 + uPointer.x * 1.2) * 0.18;
    float ripple = sin((pos.x * 0.9 - pos.y * 0.8) * 1.8 + uTime * 0.6) * 0.12;
    pos.z += waveA + waveB + ripple;
    vElevation = pos.z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const OBSIDIAN_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  varying float vElevation;
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;

  void main() {
    vec3 obsidian = vec3(0.035, 0.035, 0.035);
    vec3 smokedBronze = vec3(0.435, 0.325, 0.165);
    vec3 brushedGold = vec3(0.875, 0.725, 0.431);

    float ridge = smoothstep(-0.22, 0.42, vElevation);
    float caustic = pow(max(0.0, sin(vUv.x * 9.0 + uTime * 0.3 + vElevation * 4.0) *
                                 cos(vUv.y * 7.0 - uTime * 0.22)), 5.0);

    vec2 center = vec2(0.5 + uPointer.x * 0.08, 0.52 + uPointer.y * 0.06);
    float radial = 1.0 - smoothstep(0.12, 0.88, distance(vUv, center));

    vec3 col = mix(obsidian, smokedBronze, ridge * (0.42 + uScroll * 0.18) * radial);
    col += brushedGold * caustic * (0.26 + uScroll * 0.12) * radial;

    float edgeFade = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x)
                   * smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
    float alpha = (0.62 + caustic * 0.25) * edgeFade;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.9));
  }
`

interface ObsidianStageProps {
  scrollProgressRef: React.MutableRefObject<number>
}

export function ObsidianStage({ scrollProgressRef }: ObsidianStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    const isMobile = window.innerWidth < 768

    const scene = new THREE.Scene()

    const width = container.clientWidth || window.innerWidth
    const height = container.clientHeight || window.innerHeight

    const baseZ = isMobile ? 6.5 : 5.5
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100)
    camera.position.set(0, 0.15, baseZ)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(width, height)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.22
    renderer.outputColorSpace = THREE.SRGBColorSpace
    container.appendChild(renderer.domElement)

    // Key + Satin Gold Rim + Smoked Bronze Fill Lighting
    const ambientLight = new THREE.AmbientLight(0x1f1a12, 0.9)
    scene.add(ambientLight)

    const keyLight = new THREE.DirectionalLight(0xf6ecd7, 3.1)
    keyLight.position.set(3.5, 4.4, 4.2)
    scene.add(keyLight)

    const rimLight = new THREE.PointLight(0xdfb96e, 12.0, 15)
    rimLight.position.set(-3.2, 2.0, -1.8)
    scene.add(rimLight)

    const fillLight = new THREE.PointLight(0x8e6a34, 5.4, 12)
    fillLight.position.set(2.6, -2.0, 2.8)
    scene.add(fillLight)

    // 1. Custom GLSL Liquid Obsidian Backdrop
    const shaderUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }

    const backdropGeo = new THREE.PlaneGeometry(
      15,
      10,
      isMobile ? 36 : 72,
      isMobile ? 24 : 48
    )
    const backdropMat = new THREE.ShaderMaterial({
      vertexShader: OBSIDIAN_VERTEX,
      fragmentShader: OBSIDIAN_FRAGMENT,
      uniforms: shaderUniforms,
      transparent: true,
      depthWrite: false,
    })
    const backdropMesh = new THREE.Mesh(backdropGeo, backdropMat)
    backdropMesh.position.set(0, 0, -2.6)
    scene.add(backdropMesh)

    // 2. Procedural Sculpted Obsidian Glass Perfume Bottle
    const flaconGroup = new THREE.Group()
    scene.add(flaconGroup)

    // Heavy obsidian crystal body (MeshPhysicalMaterial)
    const bodyGeo = new THREE.BoxGeometry(1.44, 2.02, 0.74)
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x08070a,
      roughness: 0.09,
      metalness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 1.0,
      transparent: true,
      opacity: 0.9,
    })
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat)
    flaconGroup.add(bodyMesh)

    // Inner glowing smoked-bronze elixir chamber
    const coreGeo = new THREE.BoxGeometry(1.16, 1.54, 0.48)
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x6f532a,
      emissive: 0x2b2010,
      emissiveIntensity: 0.9,
      roughness: 0.18,
      metalness: 0.16,
    })
    const coreMesh = new THREE.Mesh(coreGeo, coreMat)
    coreMesh.position.y = -0.12
    flaconGroup.add(coreMesh)

    // Satin midnight-gold atomizer collar
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xdfb96e,
      roughness: 0.24,
      metalness: 0.95,
    })
    const collarGeo = new THREE.CylinderGeometry(0.24, 0.29, 0.24, 36)
    const collarMesh = new THREE.Mesh(collarGeo, goldMat)
    collarMesh.position.y = 1.1
    flaconGroup.add(collarMesh)

    // Weighted midnight obsidian cap with satin gold crown inlay
    const capGeo = new THREE.BoxGeometry(0.78, 0.58, 0.58)
    const capMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b0b0a,
      roughness: 0.16,
      metalness: 0.45,
      clearcoat: 0.92,
      clearcoatRoughness: 0.1,
    })
    const capMesh = new THREE.Mesh(capGeo, capMat)
    capMesh.position.y = 1.5
    flaconGroup.add(capMesh)

    const crownGeo = new THREE.BoxGeometry(0.8, 0.045, 0.6)
    const crownMesh = new THREE.Mesh(crownGeo, goldMat)
    crownMesh.position.y = 1.22
    flaconGroup.add(crownMesh)

    // Gold front atelier plaque
    const plaqueGeo = new THREE.PlaneGeometry(0.88, 0.54)
    const plaqueMesh = new THREE.Mesh(plaqueGeo, goldMat)
    plaqueMesh.position.set(0, 0.08, 0.375)
    flaconGroup.add(plaqueMesh)

    // Subtle orbiting hairline satin-gold rings
    const ringGeo = new THREE.TorusGeometry(1.78, 0.009, 12, 96)
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd4ae62,
      transparent: true,
      opacity: 0.34,
    })
    const haloMesh = new THREE.Mesh(ringGeo, ringMat)
    haloMesh.rotation.x = Math.PI * 0.42
    haloMesh.rotation.y = -Math.PI * 0.14
    flaconGroup.add(haloMesh)

    // 3. Swirling Champagne Gold Mist Particles orbiting the bottle
    const mistCount = isMobile ? 60 : 180
    const mistGeo = new THREE.SphereGeometry(0.028, 6, 6)
    const mistMat = new THREE.MeshBasicMaterial({
      color: 0xdfb96e,
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const mistMesh = new THREE.InstancedMesh(mistGeo, mistMat, mistCount)
    scene.add(mistMesh)

    const dummy = new THREE.Object3D()
    const mistSeeds = Array.from({ length: mistCount }, () => ({
      radius: 1.25 + Math.random() * 2.1,
      angle: Math.random() * Math.PI * 2,
      height: (Math.random() - 0.5) * 3.4,
      speed: 0.16 + Math.random() * 0.3,
      scale: 0.35 + Math.random() * 1.15,
      phase: Math.random() * Math.PI * 2,
    }))

    const pointerTarget = { x: 0, y: 0 }
    const pointerCurrent = { x: 0, y: 0 }

    const onPointerMove = (e: PointerEvent) => {
      if (!isFinePointer || prefersReduced) return
      pointerTarget.x = (e.clientX / window.innerWidth) * 2 - 1
      pointerTarget.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth
      const h = container.clientHeight || window.innerHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    let isVisible = true
    let isDocHidden = document.hidden
    let rafId = 0
    let lastTime = performance.now()
    let elapsed = 0

    const renderFrame = (dt: number) => {
      elapsed += dt
      const p = scrollProgressRef.current
      const lerp = 1 - Math.exp(-dt * 4.5)
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * lerp
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * lerp

      shaderUniforms.uTime.value = elapsed
      shaderUniforms.uScroll.value = p
      shaderUniforms.uPointer.value.set(pointerCurrent.x, pointerCurrent.y)

      // Smooth scroll-choreographed rotation & cinematic zoom across 4 chapters
      const targetZ = (window.innerWidth < 768 ? 6.5 : 5.5) - Math.sin(p * Math.PI) * 1.25 - p * 0.35
      camera.position.z += (targetZ - camera.position.z) * 0.08
      camera.position.y = 0.15 + Math.sin(p * Math.PI * 2) * 0.16
      camera.lookAt(0, 0.05, 0)

      flaconGroup.rotation.y =
        0.35 + elapsed * 0.18 + p * Math.PI * 2.2 + pointerCurrent.x * 0.32
      flaconGroup.rotation.x =
        0.06 + Math.sin(p * Math.PI) * 0.14 - pointerCurrent.y * 0.16
      flaconGroup.position.y = Math.sin(elapsed * 0.85) * 0.08

      // Subtle cap lift during Chapter 02 (Alchemy)
      const alchemyLift = Math.max(0, Math.sin(Math.min(1, Math.max(0, (p - 0.2) * 2.5)) * Math.PI)) * 0.24
      capMesh.position.y = 1.5 + alchemyLift
      crownMesh.position.y = 1.22 + alchemyLift

      haloMesh.rotation.z = elapsed * 0.18 + p * 1.5

      // Swirling golden mist orbit
      for (let i = 0; i < mistCount; i++) {
        const s = mistSeeds[i]
        const theta = s.angle + elapsed * s.speed + p * 3.4
        const r = s.radius + Math.sin(elapsed * 0.7 + s.phase) * 0.18
        const y = s.height + Math.sin(elapsed * 0.5 + s.phase) * 0.25
        dummy.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r * 0.65)
        const pulse = s.scale * (0.65 + Math.sin(elapsed * 1.5 + s.phase) * 0.35)
        dummy.scale.setScalar(pulse)
        dummy.updateMatrix()
        mistMesh.setMatrixAt(i, dummy.matrix)
      }
      mistMesh.instanceMatrix.needsUpdate = true

      renderer.render(scene, camera)
    }

    const animate = (now: number) => {
      if (!isVisible || isDocHidden) {
        rafId = 0
        return
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      renderFrame(dt)
      rafId = requestAnimationFrame(animate)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting
        if (isVisible && !isDocHidden && !prefersReduced && rafId === 0) {
          lastTime = performance.now()
          rafId = requestAnimationFrame(animate)
        }
      },
      { threshold: 0.01 }
    )
    observer.observe(container)

    const onVisibilityChange = () => {
      isDocHidden = document.hidden
      if (!isDocHidden && isVisible && !prefersReduced && rafId === 0) {
        lastTime = performance.now()
        rafId = requestAnimationFrame(animate)
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    renderFrame(0.016)
    if (!prefersReduced) {
      rafId = requestAnimationFrame(animate)
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', onResize)

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
          obj.geometry.dispose()
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose())
          } else {
            obj.material.dispose()
          }
        }
      })
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [scrollProgressRef])

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10"
    />
  )
}
