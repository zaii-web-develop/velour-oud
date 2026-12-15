import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export function GoldDustOverlay() {
  const mountRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    const isMobile = window.innerWidth < 768

    const width = container.clientWidth || window.innerWidth
    const height = container.clientHeight || window.innerHeight

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50)
    camera.position.z = 6

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(width, height)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    container.appendChild(renderer.domElement)

    // Scaled down on mobile (< 768px) to hold 60fps
    const count = isMobile ? 48 : 165
    const geo = new THREE.OctahedronGeometry(0.018, 0)
    const mat = new THREE.MeshBasicMaterial({
      color: 0xe9c349,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const mesh = new THREE.InstancedMesh(geo, mat, count)
    scene.add(mesh)

    const dummy = new THREE.Object3D()
    const seeds = Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 11,
      y: (Math.random() - 0.5) * 7,
      z: (Math.random() - 0.5) * 3.5,
      speed: 0.09 + Math.random() * 0.22,
      drift: 0.14 + Math.random() * 0.25,
      scale: 0.35 + Math.random() * 1.1,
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
    let isHidden = document.hidden
    let rafId = 0
    let lastTime = performance.now()
    let elapsed = 0

    const renderFrame = (dt: number) => {
      elapsed += dt
      const lerp = 1 - Math.exp(-dt * 4)
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * lerp
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * lerp

      camera.position.x = pointerCurrent.x * 0.42
      camera.position.y = pointerCurrent.y * 0.26
      camera.lookAt(0, 0, 0)

      for (let i = 0; i < count; i++) {
        const s = seeds[i]
        const y = ((s.y + elapsed * s.speed + 3.5) % 7) - 3.5
        const x = s.x + Math.sin(elapsed * 0.55 + s.phase) * s.drift
        dummy.position.set(x, y, s.z)
        dummy.rotation.set(elapsed * 0.4 + s.phase, elapsed * 0.3, 0)
        const pulse = s.scale * (0.7 + Math.sin(elapsed * 1.6 + s.phase) * 0.3)
        dummy.scale.setScalar(pulse)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
      renderer.render(scene, camera)
    }

    const animate = (now: number) => {
      if (!isVisible || isHidden) {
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
        if (isVisible && !isHidden && !prefersReduced && rafId === 0) {
          lastTime = performance.now()
          rafId = requestAnimationFrame(animate)
        }
      },
      { threshold: 0.01 }
    )
    observer.observe(container)

    const onVisibilityChange = () => {
      isHidden = document.hidden
      if (!isHidden && isVisible && !prefersReduced && rafId === 0) {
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
      geo.dispose()
      mat.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20"
    />
  )
}
