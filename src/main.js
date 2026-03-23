import './style.css'
import * as THREE from 'three'


const scene = new THREE.Scene()
scene.background = new THREE.Color(0x050506)
scene.fog = new THREE.Fog(0x050506, 10, 42)

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  150
)
camera.position.set(0, 1.8, 8)

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.outputColorSpace = THREE.SRGBColorSpace
document.body.appendChild(renderer.domElement)

const ambientLight = new THREE.AmbientLight(0xffffff, 0.75)
scene.add(ambientLight)

const keyLight = new THREE.DirectionalLight(0xfff2d6, 1.25)
keyLight.position.set(6, 8, 6)
scene.add(keyLight)

const rimLight = new THREE.PointLight(0xa855f7, 8, 30)
rimLight.position.set(-6, 3, 4)
scene.add(rimLight)

const blueLight = new THREE.PointLight(0x4da3ff, 7, 35)
blueLight.position.set(8, 3, -6)
scene.add(blueLight)

const redLight = new THREE.PointLight(0xaa1c2f, 4, 28)
redLight.position.set(-8, 2, -12)
scene.add(redLight)


const blackout = document.createElement('div')
blackout.id = 'blackout-overlay'
document.body.appendChild(blackout)

const blockReveal = document.createElement('div')
blockReveal.id = 'block-reveal'
document.body.appendChild(blockReveal)

const portfolioPlaceholder = document.createElement('div')
portfolioPlaceholder.id = 'portfolio-placeholder'
portfolioPlaceholder.innerHTML = `
  <div class="portfolio-title-wrap">
    <div class="portfolio-kicker">
      <span class="kicker-word">AYUSH</span>
      <span class="kicker-word">WORLD</span>
    </div>
    <div class="portfolio-title">
      <span class="title-word">EDITORIAL</span>
      <span class="title-word">UNIVERSE</span>
    </div>
  </div>
`
document.body.appendChild(portfolioPlaceholder)

const mainHome = document.createElement('div')
mainHome.id = 'main-home'
mainHome.innerHTML = `
  <header class="topbar world-topbar">
    <div class="brand">AYUSH / WORLD</div>
    <nav class="nav world-nav">
      <button data-zone="hero">Hero</button>
      <button data-zone="tv">TV Tower</button>
      <button data-zone="reel">Film Reel</button>
      <button data-zone="vision">Vision</button>
      <button data-zone="tech">Tech</button>
    </nav>
  </header>

  <div class="world-hud compact">
    <div class="world-kicker">CREATIVE DEVELOPER • 3D WEB • CINEMATIC INTERFACES</div>
    <h1 class="world-title">AYUSH WORLD</h1>
    <p class="world-copy">
      Hover objects. Click them. Scroll through the world.
    </p>
  </div>

  <div class="world-panel" id="world-panel">
    <div class="panel-tag" id="panel-tag">HOME</div>
    <div class="panel-title" id="panel-title">Editorial Universe</div>
    <div class="panel-text" id="panel-text">
      A 3D portfolio built from newspaper, film, screens, perspective, and systems.
    </div>
  </div>
`
document.body.appendChild(mainHome)

const panelTag = mainHome.querySelector('#panel-tag')
const panelTitle = mainHome.querySelector('#panel-title')
const panelText = mainHome.querySelector('#panel-text')

function showMainHome() {
  mainHome.classList.add('active')
}

mainHome.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-zone]')
  if (!btn) return
  const zone = btn.dataset.zone
  if (!zoneTargets[zone]) return
  selectedZone = zone
})


function buildBlockRevealGrid() {
  blockReveal.innerHTML = ''
  const cols = 14
  const rows = 8
  for (let i = 0; i < cols * rows; i++) {
    const cell = document.createElement('div')
    cell.className = 'block-cell'
    blockReveal.appendChild(cell)
  }
}
buildBlockRevealGrid()

function randomizeReveal() {
  const cells = [...blockReveal.querySelectorAll('.block-cell')]
  const shuffled = [...cells].sort(() => Math.random() - 0.5)
  shuffled.forEach((cell, index) => {
    setTimeout(() => {
      cell.classList.add('show')
    }, index * 16)
  })
}

function clearReveal() {
  const cells = [...blockReveal.querySelectorAll('.block-cell')]
  cells.forEach((cell) => cell.classList.remove('show'))
}

function animateTitleExit() {
  const titleWords = [...portfolioPlaceholder.querySelectorAll('.title-word')]
  const kickerWords = [...portfolioPlaceholder.querySelectorAll('.kicker-word')]

  titleWords.forEach((word, index) => {
    setTimeout(() => {
      word.classList.add('exit-left')
    }, index * 220)
  })

  kickerWords.forEach((word, index) => {
    setTimeout(() => {
      word.classList.add('exit-right')
    }, index * 180)
  })
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

function easeInOutCubic(t) {
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

function roundRect(ctx, x, y, width, height, radius, fill = true, stroke = false) {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + width, y, x + width, y + height, r)
  ctx.arcTo(x + width, y + height, x, y + height, r)
  ctx.arcTo(x, y + height, x, y, r)
  ctx.arcTo(x, y, x + width, y, r)
  ctx.closePath()
  if (fill) ctx.fill()
  if (stroke) ctx.stroke()
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = Infinity) {
  const words = text.split(' ')
  let line = ''
  let linesUsed = 0

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' '
    const metrics = ctx.measureText(testLine)

    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, y)
      line = words[i] + ' '
      y += lineHeight
      linesUsed++
      if (linesUsed >= maxLines - 1) break
    } else {
      line = testLine
    }
  }

  if (linesUsed < maxLines) {
    ctx.fillText(line.trim(), x, y)
  }
}

function drawColumnText(ctx, text, x, y, width, lineHeight, linesCount) {
  const words = text.split(' ')
  let line = ''
  let currentY = y
  let used = 0

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' '
    if (ctx.measureText(testLine).width > width && i > 0) {
      ctx.fillText(line.trim(), x, currentY)
      line = words[i] + ' '
      currentY += lineHeight
      used++
      if (used >= linesCount) return
    } else {
      line = testLine
    }
  }

  if (used < linesCount) {
    ctx.fillText(line.trim(), x, currentY)
  }
}

function makeLabelTexture(title, subtitle, big = false) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = 'rgba(0,0,0,0)'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.fillStyle = 'rgba(255,255,255,0.08)'
  roundRect(ctx, 24, 24, 976, 464, 34)

  ctx.strokeStyle = 'rgba(255,255,255,0.18)'
  ctx.lineWidth = 2
  roundRect(ctx, 24, 24, 976, 464, 34, false, true)

  ctx.fillStyle = '#b9afd5'
  ctx.font = '32px Arial'
  ctx.fillText(subtitle.toUpperCase(), 74, 120)

  ctx.fillStyle = '#f5f0ff'
  ctx.font = big ? 'bold 92px Arial' : 'bold 72px Arial'
  wrapText(ctx, title, 72, 230, 860, 88, 3)

  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function makePosterTexture(options = {}) {
  const {
    bg = '#ece7da',
    title = 'AYUSH',
    subtitle = 'INTERACTIVE WORLD',
    accent = '#c81d25',
    body = 'Creative developer exploring atmosphere, motion, and interactive storytelling in the browser.',
    align = 'left'
  } = options

  const canvas = document.createElement('canvas')
  canvas.width = 900
  canvas.height = 1400
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 900, 1400)

  for (let i = 0; i < 5000; i++) {
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.03})`
    ctx.fillRect(Math.random() * 900, Math.random() * 1400, 1, 1)
  }

  ctx.fillStyle = '#111'
  ctx.font = 'bold 170px Arial'
  ctx.textAlign = align
  const x = align === 'center' ? 450 : 70
  wrapText(ctx, title, x, 220, 760, 145, 4)

  ctx.fillStyle = accent
  ctx.fillRect(70, 720, 760, 220)

  ctx.fillStyle = '#fff'
  ctx.font = 'bold 54px Arial'
  ctx.textAlign = 'left'
  wrapText(ctx, subtitle, 100, 820, 650, 62, 3)

  ctx.fillStyle = '#111'
  ctx.font = '28px Georgia'
  wrapText(ctx, body, 76, 1080, 740, 42, 6)

  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}


function drawSupercarScene(ctx, x, y, w, h, opts = {}) {
  const { time = 0, animated = false, exitProgress = 0 } = opts
  const speed = animated ? time : 0

  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()

  const laneOffset = ((speed * 720) % 180)

  const bg = ctx.createLinearGradient(x, y, x, y + h)
  bg.addColorStop(0, '#687380')
  bg.addColorStop(0.38, '#a8b0b8')
  bg.addColorStop(0.39, '#363b42')
  bg.addColorStop(1, '#171a20')
  ctx.fillStyle = bg
  ctx.fillRect(x, y, w, h)

  ctx.fillStyle = 'rgba(235,245,255,0.18)'
  for (let i = 0; i < 7; i++) {
    const wx = x + 18 + i * 92
    ctx.fillRect(wx, y + 10, 34, 180)
  }

  const roadY = y + h * 0.70
  const roadH = h * 0.18
  const roadGrad = ctx.createLinearGradient(x, roadY, x, roadY + roadH)
  roadGrad.addColorStop(0, '#2f343b')
  roadGrad.addColorStop(1, '#111419')
  ctx.fillStyle = roadGrad
  ctx.fillRect(x, roadY, w, roadH)

  ctx.fillStyle = '#d8c49d'
  for (let i = -2; i < 7; i++) {
    const stripeX = x + i * 180 - laneOffset
    roundRect(ctx, stripeX, roadY + roadH * 0.34, 92, 10, 4)
  }

  const exitShift = easeInOutCubic(exitProgress) * -460
  const fadeOut = 1 - easeOutCubic(clamp(exitProgress * 1.15, 0, 1))
  const bob = animated ? Math.sin(speed * 9) * 2.5 : 0
  const bodyShift = animated ? Math.sin(speed * 3.2) * 2 : 0

  const carX = x + 150 + bodyShift + exitShift
  const carY = y + 148 + bob

  ctx.save()
  ctx.globalAlpha = fadeOut
  ctx.fillStyle = 'rgba(0,0,0,0.26)'
  ctx.beginPath()
  ctx.ellipse(carX + 165, carY + 145, 200, 34, 0, 0, Math.PI * 2)
  ctx.fill()

  const bodyGrad = ctx.createLinearGradient(carX, carY + 10, carX + 250, carY + 120)
  bodyGrad.addColorStop(0, '#ff4354')
  bodyGrad.addColorStop(0.5, '#db223d')
  bodyGrad.addColorStop(1, '#8f1327')
  ctx.fillStyle = bodyGrad

  ctx.beginPath()
  ctx.moveTo(carX + 22, carY + 107)
  ctx.lineTo(carX + 58, carY + 62)
  ctx.lineTo(carX + 112, carY + 32)
  ctx.lineTo(carX + 192, carY + 22)
  ctx.lineTo(carX + 238, carY + 46)
  ctx.lineTo(carX + 258, carY + 74)
  ctx.lineTo(carX + 240, carY + 106)
  ctx.lineTo(carX + 212, carY + 116)
  ctx.lineTo(carX + 58, carY + 122)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = '#17181d'
  ctx.beginPath()
  ctx.moveTo(carX + 110, carY + 40)
  ctx.lineTo(carX + 184, carY + 29)
  ctx.lineTo(carX + 208, carY + 55)
  ctx.lineTo(carX + 144, carY + 69)
  ctx.lineTo(carX + 91, carY + 65)
  ctx.closePath()
  ctx.fill()

  function drawWheel(cx, cy, r) {
    ctx.fillStyle = '#0b0c0e'
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#23262b'
    ctx.beginPath()
    ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2)
    ctx.fill()
  }

  drawWheel(carX + 84, carY + 123, 24)
  drawWheel(carX + 209, carY + 117, 24)
  ctx.restore()
  ctx.restore()
}

function createNewspaperTexture(opts = {}) {
  const { time = 0, animated = false, exitProgress = 0 } = opts

  const canvas = document.createElement('canvas')
  canvas.width = 1600
  canvas.height = 2200
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#e9dcc3'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  for (let i = 0; i < 14000; i++) {
    const alpha = Math.random() * 0.028
    ctx.fillStyle = `rgba(0,0,0,${alpha})`
    ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 1, 1)
  }

  ctx.strokeStyle = 'rgba(0,0,0,0.35)'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(80, 170)
  ctx.lineTo(1520, 170)
  ctx.stroke()

  ctx.fillStyle = '#201914'
  ctx.font = 'bold 72px Georgia'
  ctx.textAlign = 'center'
  ctx.fillText('THE AYUSH EDITION', 800, 130)

  ctx.font = '28px Georgia'
  ctx.textAlign = 'left'
  ctx.fillText('Creative Portfolio Issue', 90, 130)
  ctx.textAlign = 'right'
  ctx.fillText('Interactive Story', 1510, 130)

  ctx.textAlign = 'left'
  ctx.fillStyle = '#15110d'
  ctx.font = 'bold 118px Georgia'
  wrapText(ctx, 'Ayush Builds Worlds That Feel Alive', 90, 330, 1420, 108, 3)

  ctx.font = '36px Georgia'
  ctx.fillStyle = '#3b3028'
  wrapText(
    ctx,
    'A creative developer blending immersive design, cinematic transitions, editorial visuals, and interaction design into one digital universe.',
    95,
    610,
    1380,
    50,
    3
  )

  const leftX = 95
  const centerX = 480
  const rightX = 1180
  const colTop = 760
  const colWidth = 300

  const bodyText =
    'Ayush is a creative developer focused on building immersive digital experiences that go beyond traditional websites. He explores 3D worlds, editorial storytelling, motion-driven scenes, symbolic interfaces, and interactive visual systems that feel more like installations than pages. His work blends atmosphere, code, design, and experimentation to create memorable digital spaces with identity.'

  ctx.fillStyle = '#433730'
  ctx.font = '26px Georgia'
  drawColumnText(ctx, bodyText, leftX, colTop, colWidth, 42, 24)
  drawColumnText(ctx, bodyText, rightX, colTop, colWidth, 42, 24)

  drawSupercarScene(ctx, centerX, colTop, 620, 390, {
    time,
    animated,
    exitProgress
  })

  ctx.fillStyle = '#1b1714'
  ctx.font = 'bold 44px Georgia'
  wrapText(ctx, 'Editorial Motion, 3D Space, and Atmosphere Become the Identity', centerX, 1210, 620, 52, 4)

  ctx.fillStyle = '#433730'
  ctx.font = '24px Georgia'
  wrapText(
    ctx,
    'This portfolio world connects newspaper, film, CRT screens, perspective sculptures, and holographic systems into one cinematic homepage.',
    centerX,
    1400,
    600,
    36,
    5
  )

  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy()
  texture.needsUpdate = true
  return texture
}

const initialTexture = createNewspaperTexture()

const newspaperGroup = new THREE.Group()
scene.add(newspaperGroup)

const paperGeometry = new THREE.BoxGeometry(5.6, 7.4, 0.06)

const paperMaterials = [
  new THREE.MeshStandardMaterial({ color: 0xd8ccb3 }),
  new THREE.MeshStandardMaterial({ color: 0xd8ccb3 }),
  new THREE.MeshStandardMaterial({ color: 0xd8ccb3 }),
  new THREE.MeshStandardMaterial({ color: 0xd8ccb3 }),
  new THREE.MeshStandardMaterial({
    map: initialTexture,
    roughness: 0.95,
    metalness: 0.02
  }),
  new THREE.MeshStandardMaterial({ color: 0xd8ccb3 })
]

const paper = new THREE.Mesh(paperGeometry, paperMaterials)
paper.rotation.y = -0.35
paper.rotation.x = -0.08
newspaperGroup.add(paper)


const particles = new THREE.Group()
scene.add(particles)

for (let i = 0; i < 260; i++) {
  const p = new THREE.Mesh(
    new THREE.SphereGeometry(0.015, 8, 8),
    new THREE.MeshBasicMaterial({
      color: i % 3 === 0 ? 0xa855f7 : i % 3 === 1 ? 0x5b2a86 : 0x1f5eff
    })
  )
  p.position.set(
    (Math.random() - 0.5) * 44,
    (Math.random() - 0.5) * 24,
    (Math.random() - 0.5) * 44
  )
  particles.add(p)
}


const world = new THREE.Group()
world.visible = false
scene.add(world)

const interactiveObjects = []
const hoverOffset = new THREE.Vector3()
const raycaster = new THREE.Raycaster()
const mouse = new THREE.Vector2(-10, -10)
let hoveredObject = null

function registerInteractive(mesh, data) {
  mesh.userData.interactive = true
  mesh.userData.info = data
  interactiveObjects.push(mesh)
}

function createFloor() {
  const g = new THREE.CircleGeometry(28, 80)
  const m = new THREE.MeshStandardMaterial({
    color: 0x09090b,
    roughness: 0.92,
    metalness: 0.08
  })
  const floor = new THREE.Mesh(g, m)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -1.6
  world.add(floor)
}
createFloor()

function createBackdropTextPanels() {
  const group = new THREE.Group()
  const tex1 = makeLabelTexture('AYUSH WORLD', 'immersive portfolio', true)
  const mat1 = new THREE.MeshBasicMaterial({
    map: tex1,
    transparent: true,
    opacity: 0.15
  })
  const mesh1 = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), mat1)
  mesh1.position.set(-8, 3, -11)
  group.add(mesh1)

  const tex2 = makeLabelTexture('BUILD / MOTION / DEPTH', 'editorial interface', false)
  const mat2 = new THREE.MeshBasicMaterial({
    map: tex2,
    transparent: true,
    opacity: 0.12
  })
  const mesh2 = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), mat2)
  mesh2.position.set(10, 2.5, -14)
  mesh2.rotation.y = -0.3
  group.add(mesh2)

  world.add(group)
}
createBackdropTextPanels()

const heroZone = new THREE.Group()
heroZone.position.set(0, 0, 0)
world.add(heroZone)

const heroLabelTex = makeLabelTexture('Ayush builds worlds that feel alive.', 'hero / editorial')
const heroLabel = new THREE.Mesh(
  new THREE.PlaneGeometry(4.8, 2.4),
  new THREE.MeshBasicMaterial({ map: heroLabelTex, transparent: true })
)
heroLabel.position.set(-4.7, 2.4, 1)
heroLabel.rotation.y = 0.18
heroZone.add(heroLabel)

const floatingPaper = paper.clone()
floatingPaper.material = paperMaterials.map((m, i) =>
  i === 4 ? new THREE.MeshStandardMaterial({ map: initialTexture, roughness: 0.96, metalness: 0.02 }) : m.clone()
)
floatingPaper.position.set(0.8, 1.2, -0.2)
floatingPaper.rotation.set(-0.1, -0.45, 0.06)
heroZone.add(floatingPaper)
registerInteractive(floatingPaper, {
  tag: 'HERO',
  title: 'Living Newspaper',
  text: 'The homepage opens with your story as a physical object: bold headline, moving center image, and editorial atmosphere.'
})

const tvZone = new THREE.Group()
tvZone.position.set(11, 0, -5)
world.add(tvZone)

function createTVScreenTexture(title, subtitle, colorA, colorB) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 768
  const ctx = canvas.getContext('2d')

  const grad = ctx.createLinearGradient(0, 0, 1024, 768)
  grad.addColorStop(0, colorA)
  grad.addColorStop(1, colorB)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 1024, 768)

  for (let i = 0; i < 2000; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.04})`
    ctx.fillRect(Math.random() * 1024, Math.random() * 768, 1, 1)
  }

  ctx.fillStyle = '#111'
  ctx.font = 'bold 150px Arial'
  ctx.textAlign = 'center'
  ctx.fillText(title, 512, 300)
  ctx.font = 'bold 64px Arial'
  ctx.fillText(subtitle, 512, 430)

  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function createTV(width = 2.6, height = 2.0, screenTexture) {
  const group = new THREE.Group()

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, 0.8),
    new THREE.MeshStandardMaterial({
      color: 0x574b3e,
      roughness: 0.9,
      metalness: 0.05
    })
  )
  group.add(body)

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.78, height * 0.62),
    new THREE.MeshBasicMaterial({ map: screenTexture })
  )
  screen.position.z = 0.41
  group.add(screen)

  const knob1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.12, 18),
    new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.7 })
  )
  knob1.rotation.x = Math.PI / 2
  knob1.position.set(width * 0.35, 0.35, 0.43)
  group.add(knob1)

  const knob2 = knob1.clone()
  knob2.position.y = 0.08
  group.add(knob2)

  return group
}

const tvData = [
  ['DESIGN', 'VISUALS', '#d8d4c8', '#534b44'],
  ['CODE', 'SYSTEMS', '#1d2c48', '#6ea3ff'],
  ['3D', 'WORLDS', '#1d1d20', '#9627c7'],
  ['FILM', 'STORY', '#661a22', '#d1a86f']
]

tvData.forEach((item, i) => {
  const tex = createTVScreenTexture(item[0], item[1], item[2], item[3])
  const tv = createTV(2.8, 2.1, tex)
  tv.position.set(
    (i % 2) * 1.8 - 0.8,
    Math.floor(i / 2) * 2.0 - 0.2,
    (i % 2) * -0.25
  )
  tv.rotation.y = i % 2 === 0 ? 0.12 : -0.12
  tvZone.add(tv)
  registerInteractive(tv, {
    tag: 'TV TOWER',
    title: `${item[0]} / ${item[1]}`,
    text: `One side of your creative identity: ${item[0].toLowerCase()}, ${item[1].toLowerCase()}, and atmospheric visual storytelling.`
  })
})

/* zone 3 film reel */
const reelZone = new THREE.Group()
reelZone.position.set(-11, 0.4, -7)
world.add(reelZone)

const reelCore = new THREE.Mesh(
  new THREE.CylinderGeometry(2.1, 2.1, 0.34, 48),
  new THREE.MeshStandardMaterial({
    color: 0xb8b1a3,
    roughness: 0.65,
    metalness: 0.38
  })
)
reelCore.rotation.x = Math.PI / 2
reelZone.add(reelCore)

for (let i = 0; i < 8; i++) {
  const hole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 0.5, 24),
    new THREE.MeshStandardMaterial({
      color: 0x050506,
      roughness: 1
    })
  )
  const a = (Math.PI * 2 * i) / 8
  hole.position.set(Math.cos(a) * 1.2, Math.sin(a) * 1.2, 0)
  hole.rotation.x = Math.PI / 2
  reelZone.add(hole)
}

const reelEntries = [
  { title: 'ABOUT', z: 0, y: 3.2, x: 0 },
  { title: 'PROJECTS', z: 0.4, y: -3.2, x: 0.1 },
  { title: 'SKILLS', z: 0.1, y: 0.2, x: 3.5 },
  { title: 'CONTACT', z: -0.2, y: -0.1, x: -3.5 }
]

reelEntries.forEach((entry) => {
  const tex = makePosterTexture({
    title: entry.title,
    subtitle: 'ROTATE INTO VIEW',
    accent: '#b60f22',
    body: `A navigational object in the world. ${entry.title} is not a section card — it is a physical selection in space.`
  })

  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 2.4),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
  )
  plane.position.set(entry.x, entry.y * 0.34, entry.z)
  plane.lookAt(new THREE.Vector3(0, 0, 4))
  reelZone.add(plane)

  registerInteractive(plane, {
    tag: 'FILM REEL',
    title: entry.title,
    text: `${entry.title} becomes part of a rotating cinematic selector instead of a normal website menu.`
  })
})


const visionZone = new THREE.Group()
visionZone.position.set(1.5, 0.2, -10)
visionZone.scale.set(0.9, 0.9, 0.9)
world.add(visionZone)

const visionCore = new THREE.Group()
visionZone.add(visionCore)

/* central pillar */
const corePillar = new THREE.Mesh(
  new THREE.CylinderGeometry(0.22, 0.22, 5.8, 24),
  new THREE.MeshStandardMaterial({
    color: 0x0f1726,
    roughness: 0.28,
    metalness: 0.92
  })
)
corePillar.position.y = 1.8
visionCore.add(corePillar)

/* glowing center nodes */
const nodeMaterial = new THREE.MeshStandardMaterial({
  color: 0x9fd0ff,
  emissive: 0x2a6fff,
  emissiveIntensity: 1.4,
  roughness: 0.18,
  metalness: 0.75
})

const coreNodes = []
for (let i = 0; i < 3; i++) {
  const node = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 36, 36),
    nodeMaterial.clone()
  )
  node.position.set(0, i * 1.55 + 0.3, 0)
  visionCore.add(node)
  coreNodes.push(node)

  registerInteractive(node, {
    tag: 'VISION CORE',
    title: ['Interface Logic', 'Data Vision', 'Interactive Systems'][i],
    text: 'A futuristic node in the system representing how design, motion, and interface intelligence connect.'
  })
}

/* orbit rings */
const orbitRings = []
for (let i = 0; i < 3; i++) {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.05 + i * 0.32, 0.03, 16, 100),
    new THREE.MeshStandardMaterial({
      color: i === 0 ? 0x5ea8ff : i === 1 ? 0x8a5cff : 0x00d0ff,
      emissive: i === 0 ? 0x2d6cff : i === 1 ? 0x5b2cff : 0x00aaff,
      emissiveIntensity: 1.15,
      roughness: 0.2,
      metalness: 0.88
    })
  )
  ring.position.y = 1.8
  ring.rotation.x = Math.PI / 2
  ring.rotation.y = i * 0.7
  visionCore.add(ring)
  orbitRings.push(ring)
}

/* floating side panels */
const visionPanels = []
const panelTitles = ['IMMERSION', 'MOTION', 'DEPTH', 'STORY']

for (let i = 0; i < 4; i++) {
  const tex = makePosterTexture({
    bg: '#07111f',
    title: panelTitles[i],
    subtitle: 'VISION SYSTEM',
    accent: i % 2 === 0 ? '#2c7cff' : '#8e44ff',
    body: 'Interactive atmosphere, cinematic movement, layered depth, and responsive visual language.'
  })

  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 2.5),
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide
    })
  )

  const angle = (Math.PI * 2 * i) / 4
  panel.position.set(
    Math.cos(angle) * 3.2,
    1.6 + (i % 2) * 0.4,
    Math.sin(angle) * 2.2
  )
  panel.lookAt(new THREE.Vector3(0, 1.8, 0))
  visionZone.add(panel)
  visionPanels.push(panel)

  registerInteractive(panel, {
    tag: 'VISION PANEL',
    title: panelTitles[i],
    text: `${panelTitles[i]} is treated as a live part of the system, not just a written design value.`
  })
}

/* data beams */
const beamMaterial = new THREE.MeshBasicMaterial({
  color: 0x57a6ff,
  transparent: true,
  opacity: 0.35
})

const dataBeams = []
for (let i = 0; i < 8; i++) {
  const beam = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.03, 2.4),
    beamMaterial.clone()
  )
  const angle = (Math.PI * 2 * i) / 8
  beam.position.set(Math.cos(angle) * 1.3, 1.8, Math.sin(angle) * 1.3)
  beam.rotation.y = angle
  visionZone.add(beam)
  dataBeams.push(beam)
}

/* hologram base */
const baseDisk = new THREE.Mesh(
  new THREE.CylinderGeometry(1.8, 2.1, 0.32, 40),
  new THREE.MeshStandardMaterial({
    color: 0x0b1220,
    roughness: 0.28,
    metalness: 0.92
  })
)
baseDisk.position.y = -0.6
visionZone.add(baseDisk)

const baseGlow = new THREE.Mesh(
  new THREE.CylinderGeometry(1.55, 1.75, 0.02, 40),
  new THREE.MeshBasicMaterial({
    color: 0x2f7bff,
    transparent: true,
    opacity: 0.5
  })
)
baseGlow.position.y = -0.42
visionZone.add(baseGlow)

const techZone = new THREE.Group()
techZone.position.set(12, 0.2, -15)
world.add(techZone)

const keyboardBase = new THREE.Mesh(
  new THREE.BoxGeometry(3.6, 0.18, 2.0),
  new THREE.MeshStandardMaterial({
    color: 0x111825,
    roughness: 0.3,
    metalness: 0.75
  })
)
keyboardBase.position.set(0, -0.8, 0)
techZone.add(keyboardBase)

const pedestal = new THREE.Mesh(
  new THREE.CylinderGeometry(1.7, 1.9, 0.42, 32),
  new THREE.MeshStandardMaterial({
    color: 0x0d1320,
    roughness: 0.32,
    metalness: 0.9
  })
)
pedestal.position.y = -1.2
techZone.add(pedestal)

const holoPanels = []
for (let i = 0; i < 4; i++) {
  const tex = makePosterTexture({
    bg: '#07101e',
    title: ['THREE', 'GSAP', 'SHADERS', 'SYSTEM'][i],
    subtitle: 'TECH STACK',
    accent: '#236dff',
    body: 'Interactive frontend systems, motion logic, visual depth, and cinematic web experiences.'
  })

  const p = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 1.45),
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.72
    })
  )
  p.position.set((i % 2) * 2.25 - 1.1, 1.2 + Math.floor(i / 2) * 1.6, -Math.floor(i / 2) * 0.2)
  techZone.add(p)
  holoPanels.push(p)

  registerInteractive(p, {
    tag: 'TECH',
    title: ['Three.js', 'GSAP', 'Shaders', 'Systems'][i],
    text: 'Your technical side visualized as floating holographic modules instead of plain text badges.'
  })
}


const zoneTargets = {
  hero: {
    position: new THREE.Vector3(2.2, 1.8, 8.5),
    lookAt: new THREE.Vector3(0.5, 1.6, 0)
  },
  tv: {
    position: new THREE.Vector3(12.8, 2.4, 4.8),
    lookAt: new THREE.Vector3(11, 1.5, -5)
  },
  reel: {
    position: new THREE.Vector3(-10.2, 1.4, 3.7),
    lookAt: new THREE.Vector3(-11, 0.7, -7)
  },
  vision: {
    position: new THREE.Vector3(5.8, 3.2, -5.4),
    lookAt: new THREE.Vector3(2.6, 1.8, -13)
  },
  tech: {
    position: new THREE.Vector3(13.6, 2.0, -8.2),
    lookAt: new THREE.Vector3(12, 1.1, -15)
  }
}

let selectedZone = 'hero'
let worldScrollProgress = 0

window.addEventListener(
  'wheel',
  (e) => {
    if (state.phase !== 'homeShown') return
    worldScrollProgress += e.deltaY * 0.0005
    worldScrollProgress = clamp(worldScrollProgress, 0, 1)

    if (worldScrollProgress < 0.2) selectedZone = 'hero'
    else if (worldScrollProgress < 0.42) selectedZone = 'tv'
    else if (worldScrollProgress < 0.62) selectedZone = 'reel'
    else if (worldScrollProgress < 0.82) selectedZone = 'vision'
    else selectedZone = 'tech'
  },
  { passive: true }
)

window.addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1
})

window.addEventListener('click', () => {
  if (!hoveredObject || state.phase !== 'homeShown') return
  const info = hoveredObject.userData.info
  panelTag.textContent = info.tag
  panelTitle.textContent = info.title
  panelText.textContent = info.text
})

const startCameraPos = new THREE.Vector3(0, 1.8, 8)
const endCameraPos = new THREE.Vector3(0.62, 0.18, 1.38)
const startLookAt = new THREE.Vector3(0, 0.15, 0)
const endLookAt = new THREE.Vector3(0.36, 0.04, 0.18)
const roadPushCameraPos = new THREE.Vector3(0.55, 0.22, 0.18)
const roadPushLookAt = new THREE.Vector3(0.55, 0.22, 0.18)

const state = {
  phase: 'introHold',
  phaseTime: 0,
  totalTime: 0,
  introDuration: 2.8,
  zoomDuration: 4.0,
  loadedAt: 11.5,
  driveOutDuration: 2.2,
  roadPushDuration: 1.35,
  blackoutDuration: 0.55,
  revealDuration: 2.0,
  titleHoldDuration: 1.2,
  titleExitDuration: 1.3,
  didAnimateTitleExit: false,
  didShowMainHome: false
}

const clock = new THREE.Clock()

function setPaperTexture(opts) {
  const newMap = createNewspaperTexture(opts)
  paperMaterials[4].map.dispose()
  paperMaterials[4].map = newMap
  paperMaterials[4].needsUpdate = true
}

function updateWorldPanelFromZone(zone) {
  const map = {
    hero: {
      tag: 'HOME',
      title: 'Editorial Universe',
      text: 'A cinematic portfolio built from newspaper, typography, screens, sculpture, and systems.'
    },
    tv: {
      tag: 'TV TOWER',
      title: 'Multiple Creative Signals',
      text: 'Design, code, story, and 3D worlds shown as stacked interactive CRT screens.'
    },
    reel: {
      tag: 'FILM REEL',
      title: 'Navigation as Object',
      text: 'About, projects, skills, and contact become cinematic pieces in a rotating selector.'
    },
    vision: {
      tag: 'VISION',
      title: 'Perspective Shapes Experience',
      text: 'A symbolic sculpture about mood, viewpoint, and how people enter immersive digital spaces.'
    },
    tech: {
      tag: 'TECH',
      title: 'Holographic Build Stack',
      text: 'Three.js, motion systems, shaders, and interaction logic presented as spatial interfaces.'
    }
  }

  panelTag.textContent = map[zone].tag
  panelTitle.textContent = map[zone].title
  panelText.textContent = map[zone].text
}

function animate() {
  requestAnimationFrame(animate)

  const delta = clock.getDelta()
  state.phaseTime += delta
  state.totalTime += delta
  const totalTime = state.totalTime

  particles.rotation.y += 0.0009

  for (let i = 0; i < particles.children.length; i++) {
    const p = particles.children[i]
    p.position.y += Math.sin(totalTime * 0.6 + i) * 0.0008
  }

  newspaperGroup.rotation.y = Math.sin(totalTime * 0.5) * 0.08 - 0.1
  newspaperGroup.rotation.x = Math.sin(totalTime * 0.7) * 0.03

  if (state.phase === 'introHold' && state.phaseTime >= state.introDuration) {
    state.phase = 'zoomIn'
    state.phaseTime = 0
  }

  if (state.phase === 'zoomIn' && state.phaseTime >= state.zoomDuration) {
    state.phase = 'loadingLoop'
    state.phaseTime = 0
  }

  if (
    (state.phase === 'zoomIn' || state.phase === 'loadingLoop') &&
    totalTime >= state.loadedAt
  ) {
    state.phase = 'driveOut'
    state.phaseTime = 0
  }

  if (state.phase === 'driveOut' && state.phaseTime >= state.driveOutDuration) {
    state.phase = 'roadPush'
    state.phaseTime = 0
  }

  if (state.phase === 'roadPush' && state.phaseTime >= state.roadPushDuration) {
    state.phase = 'blackout'
    state.phaseTime = 0
    blackout.classList.add('active')
  }

  if (state.phase === 'blackout' && state.phaseTime >= state.blackoutDuration) {
    state.phase = 'blockReveal'
    state.phaseTime = 0
    blockReveal.classList.add('active')
    randomizeReveal()
  }

  if (state.phase === 'blockReveal' && state.phaseTime >= state.revealDuration) {
    state.phase = 'titleHold'
    state.phaseTime = 0
    portfolioPlaceholder.classList.add('active')

    setTimeout(() => {
      blockReveal.classList.remove('active')
      clearReveal()
      blackout.classList.remove('active')
    }, 700)
  }

  if (state.phase === 'titleHold' && state.phaseTime >= state.titleHoldDuration) {
    state.phase = 'titleExit'
    state.phaseTime = 0
    if (!state.didAnimateTitleExit) {
      animateTitleExit()
      state.didAnimateTitleExit = true
    }
  }

  if (state.phase === 'titleExit' && state.phaseTime >= state.titleExitDuration) {
    state.phase = 'homeShown'
    state.phaseTime = 0

    if (!state.didShowMainHome) {
      showMainHome()
      world.visible = true
      newspaperGroup.visible = false
      updateWorldPanelFromZone('hero')
      state.didShowMainHome = true

      setTimeout(() => {
        portfolioPlaceholder.classList.add('hidden')
      }, 600)
    }
  }


  if (state.phase === 'introHold') {
    camera.position.copy(startCameraPos)
    camera.lookAt(startLookAt)
    setPaperTexture({ time: totalTime, animated: false, exitProgress: 0 })
  }

  if (state.phase === 'zoomIn') {
    const t = easeInOutCubic(clamp(state.phaseTime / state.zoomDuration, 0, 1))
    camera.position.lerpVectors(startCameraPos, endCameraPos, t)
    const lookAtTarget = new THREE.Vector3().lerpVectors(startLookAt, endLookAt, t)
    camera.lookAt(lookAtTarget)
    setPaperTexture({ time: totalTime, animated: t > 0.68, exitProgress: 0 })
  }

  if (state.phase === 'loadingLoop') {
    camera.position.copy(endCameraPos)
    camera.lookAt(endLookAt)
    setPaperTexture({ time: totalTime, animated: true, exitProgress: 0 })
  }

  if (state.phase === 'driveOut') {
    camera.position.copy(endCameraPos)
    camera.lookAt(endLookAt)

    const exitT = easeInOutCubic(clamp(state.phaseTime / state.driveOutDuration, 0, 1))
    setPaperTexture({
      time: totalTime,
      animated: true,
      exitProgress: exitT
    })
  }

  if (state.phase === 'roadPush') {
    const t = easeInOutCubic(clamp(state.phaseTime / state.roadPushDuration, 0, 1))
    camera.position.lerpVectors(endCameraPos, roadPushCameraPos, t)

    const lookAtTarget = new THREE.Vector3().lerpVectors(endLookAt, roadPushLookAt, t)
    camera.lookAt(lookAtTarget)

    setPaperTexture({
      time: totalTime,
      animated: true,
      exitProgress: 1
    })
  }

  if (
    state.phase === 'blackout' ||
    state.phase === 'blockReveal' ||
    state.phase === 'titleHold' ||
    state.phase === 'titleExit'
  ) {
    camera.position.copy(roadPushCameraPos)
    camera.lookAt(roadPushLookAt)
    setPaperTexture({ time: totalTime, animated: true, exitProgress: 1 })
  }

  if (state.phase === 'homeShown') {
    const zone = zoneTargets[selectedZone]
    updateWorldPanelFromZone(selectedZone)

    const targetPos = zone.position.clone()
    targetPos.x += mouse.x * 0.35
    targetPos.y += mouse.y * 0.18

    const targetLook = zone.lookAt.clone()
    targetLook.x += mouse.x * 0.55
    targetLook.y += mouse.y * 0.28

    camera.position.lerp(targetPos, 0.045)
    camera.lookAt(targetLook)

    heroLabel.position.y = 2.4 + Math.sin(totalTime * 1.5) * 0.05
    floatingPaper.position.y = 1.2 + Math.sin(totalTime * 1.2) * 0.08
    floatingPaper.rotation.z = Math.sin(totalTime * 0.8) * 0.05

    tvZone.rotation.y = Math.sin(totalTime * 0.28) * 0.12
    reelZone.rotation.z = Math.sin(totalTime * 0.32) * 0.06
    reelCore.rotation.z += 0.004

    visionZone.children.forEach((child, i) => {
      if (child.geometry && child.geometry.type === 'SphereGeometry') {
        child.rotation.y += 0.006 + i * 0.001
      }
    })

    holoPanels.forEach((panel, i) => {
      panel.position.y += Math.sin(totalTime * 1.3 + i) * 0.002
    })


    raycaster.setFromCamera(mouse, camera)
    const intersects = raycaster.intersectObjects(interactiveObjects, true)
    let topInteractive = null

    if (intersects.length) {
      topInteractive = intersects.find((hit) => {
        let node = hit.object
        while (node) {
          if (node.userData && node.userData.interactive) return true
          node = node.parent
        }
        return false
      })
    }

    if (topInteractive) {
      let obj = topInteractive.object
      while (obj && !obj.userData.interactive) obj = obj.parent
      hoveredObject = obj
      document.body.style.cursor = 'pointer'
    } else {
      hoveredObject = null
      document.body.style.cursor = 'default'
    }

    interactiveObjects.forEach((obj, index) => {
      const isHover = hoveredObject === obj
      obj.scale.lerp(
        new THREE.Vector3(isHover ? 1.06 : 1, isHover ? 1.06 : 1, isHover ? 1.06 : 1),
        0.12
      )
      if (isHover) {
        obj.rotation.y += Math.sin(totalTime * 2 + index) * 0.003
      }
    })
  }

  renderer.render(scene, camera)
}

animate()

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})