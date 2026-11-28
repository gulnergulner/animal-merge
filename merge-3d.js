// Render to a transparent WebGL surface; the game composites it in board coordinates.
function createMerge3D(width, height, dpr) {
  if (!window.THREE || matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  const T = window.THREE;
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch { return null; }
  renderer.setPixelRatio(Math.min(dpr, 1.5));
  renderer.setSize(width, height, false);
  renderer.setClearColor(0, 0);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(0, width, height, 0, 1, 1200);
  camera.position.z = 600;
  const light = new T.DirectionalLight(0xffffff, 2.6);
  light.position.set(-2, 4, 5);
  scene.add(light, new T.HemisphereLight(0xfff8eb, 0x6550ae, 1.7));
  const gem = new T.OctahedronGeometry(1), halo = new T.TorusGeometry(1, .035, 6, 64);
  const active = [];
  let lost = false;
  function remove(i) {
    const {group, crystal, rim} = active.splice(i, 1)[0];
    scene.remove(group);
    crystal.dispose(); rim.dispose();
  }
  function clear() { while (active.length) remove(active.length - 1); }
  renderer.domElement.addEventListener('webglcontextlost', () => { lost = true; clear(); });
  renderer.domElement.addEventListener('webglcontextrestored', () => { lost = false; });
  function burst(x, y, radius, color, level, final) {
    if (lost) return;
    if (active.length === 6) remove(0);
    const crystal = new T.MeshPhongMaterial({color, shininess: 95, flatShading: true, transparent: true, depthWrite: false});
    const rim = new T.MeshBasicMaterial({color, transparent: true, depthWrite: false});
    const group = new T.Group(), shards = [], rings = [];
    group.position.set(x, height-y, 0);
    const count = final ? 24 : 8 + level;
    const phase = Math.random() * Math.PI * 2;
    for (let i=0; i<count; i++) {
      const mesh = new T.Mesh(gem, crystal), a = phase + i * Math.PI * 2 / count;
      const dir = new T.Vector3(Math.cos(a), Math.sin(a), .65*Math.sin(3*a));
      shards.push({mesh, dir, size: 2.6 + Math.random()*3.5, twist: Math.random()*5});
      group.add(mesh);
    }
    for(let i=0; i<(final ? 3 : level >= 4 ? 2 : 1); i++) {
      const ring = new T.Mesh(halo, rim);
      ring.rotation.set(.9+i*.3, .25, phase+i*1.4); group.add(ring); rings.push(ring);
    }
    scene.add(group); active.push({group, crystal, rim, shards, rings, radius, age:0, life:final ? 1.5 : .95});
  }
  function paint(ctx, dt) {
    if (!active.length || lost) return;
    for(let i=active.length-1;i>=0;i--) {
      const e=active[i], p=(e.age+=dt)/e.life;
      if(p>=1) { remove(i); continue; }
      const spread=1-(1-p)**2;
      e.crystal.opacity=Math.min(1,(1-p)*2); e.rim.opacity=.85*(1-p);
      for(const {mesh,dir,size,twist} of e.shards) {
        mesh.position.copy(dir).multiplyScalar(e.radius*(.5+1.25*spread));
        mesh.position.y-=30*p*p; mesh.rotation.set(twist+p*4,p*6,twist+p*2);
        mesh.scale.setScalar(size*(1-.55*p)); mesh.scale.y*=2;
      }
      for(const ring of e.rings) {ring.scale.setScalar(e.radius*(.35+1.35*spread)); ring.rotation.y+=dt*2; ring.rotation.z+=dt;}
    }
    if(active.length) { renderer.render(scene,camera); ctx.drawImage(renderer.domElement,0,0,width,height); }
  }
  return {burst, paint, clear};
}
