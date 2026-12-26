'use strict'

// Local scene units are a percentage of the width of the featured plate.
// The tips are the pivots, so lifting the handles also closes their gap.
function makeChopsticks() {
  const canvas = document.querySelector('.sticks canvas')
  if (!window.THREE || !canvas.getContext('webgl2', {alpha:true, antialias:true})) return null
  const T = THREE
  const renderer = new T.WebGLRenderer({canvas, alpha:true, antialias:true})
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(0,84,74,0,.1,300)
  camera.position.z = 130
  const key = new T.DirectionalLight(0xfff2dc, 3.4)
  const edge = new T.DirectionalLight(0xffd8c1, 2.3)
  key.position.set(-40,40,60)
  edge.position.set(70,-20,12)
  scene.add(key, edge, new T.HemisphereLight(0xffffff,0xffd2a0,1.05))
  const lacquer = new T.MeshPhongMaterial({color:0x151214,specular:0x807775,shininess:46})
  const brass = new T.MeshPhongMaterial({color:0xdf9b47,specular:0xfff4b4,shininess:26})
  const trim = new T.MeshPhongMaterial({color:0x90241a,specular:0x491c11,shininess:43})
  function rod() {
    const group = new T.Group()
    function piece(start,end,base,tip,finish) {
      const mesh = new T.Mesh(new T.CylinderGeometry(tip,base,end-start,24),finish)
      mesh.position.y = (start+end)/2
      group.add(mesh)
    }
    piece(0,61,.34,1.06,lacquer)
    piece(61,61.7,1.07,1.07,brass)
    piece(61.7,62.4,1.06,1.07,lacquer)
    piece(62.4,62.8,1.08,1.08,brass)
    piece(62.8,64.5,1.08,1.09,trim)
    piece(64.5,65,1.1,1.1,brass)
    piece(65,78.5,1.09,1.18,lacquer)
    piece(78.5,79,1.18,1.09,brass)
    scene.add(group)
    return group
  }
  const pair = [rod(),rod()]
  function resize() {
    const width = Math.max(1,Math.min(1560,Math.ceil(canvas.clientWidth * Math.min(devicePixelRatio,2))))
    renderer.setSize(width,Math.round(width*74/84),false)
  }
  resize()
  new ResizeObserver(resize).observe(canvas)
  const fallback = canvas.previousElementSibling
  canvas.addEventListener('webglcontextlost',()=>{fallback.hidden = false})
  canvas.addEventListener('webglcontextrestored',()=>{fallback.hidden = true})
  return (lift, sway, x, y, time) => {
    pair.forEach((stick,i)=>{
      const d = i ? 1 : -1
      stick.position.set(7 + x*2.6 + d*(2.8-lift) + lift*8, 5 - y*2 + lift*12 + Math.sin(time)*.62 - i*2, i*4)
      stick.rotation.set(.08 + sway*.23 + y*.04, time*.1, -.788 - d*.067 - sway*.13 - x*.03 + lift*.08, 'ZXY')
    })
    renderer.render(scene,camera)
    if(!renderer.getContext().isContextLost()) fallback.hidden = true
  }
}
