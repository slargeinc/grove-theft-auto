// Your own map marker

// ---- your own map marker: tap the big map to drop one; a yellow beam marks it in the world and it pins to the minimap edge
function pinSet(x, z, name) {
  if (S.pin && Math.hypot(S.pin.x - x, S.pin.z - z) < 45) {
    S.pin = null;
    toast('Marker removed.', 1400);
    snd(500, 0.06, 'square', 0.04);
    return;
  }
  S.pin = { x, z };
  toast(name ? `Marker set at ${name}. Follow the yellow beam.` : 'Marker set. Follow the yellow beam.', 2000);
  snd(880, 0.06, 'square', 0.05);
}
function pinTick() {
  if (!LK.pinB) {
    const m = new T.Mesh(
      new T.CylinderGeometry(1.3, 1.3, 140, 14, 1, true),
      new T.MeshBasicMaterial({
        color: 0xffd84a,
        transparent: true,
        opacity: 0.38,
        side: T.DoubleSide,
        depthWrite: false,
        fog: false,
      }),
    );
    m.visible = false;
    world.add(m);
    LK.pinB = m;
  }
  const b = LK.pinB,
    p = S.pin;
  b.visible = !!p && S.mode != 'in' && S.mode != 'title';
  if (!p) return;
  b.position.set(p.x, ground(p.x, p.z) + 69, p.z);
  if (Math.hypot(S.x - p.x, S.z - p.z) < 10 && S.mode != 'in') {
    S.pin = null;
    b.visible = false;
    toast('You reached your marker.', 1600);
    snd(990, 0.08, 'square', 0.05);
  }
}
function pinMapUI() {
  const m = $('map');
  if (!m) return;
  const pp = m.querySelector('p');
  if (pp)
    pp.textContent =
      'The red arrow is you. Tap anywhere to drop a marker with a yellow beam. Tap it again to remove it.';
  let b = $('pinx');
  if (!b) {
    const act = m.querySelector('.act');
    if (!act) return;
    b = document.createElement('button');
    b.id = 'pinx';
    b.type = 'button';
    b.textContent = 'Clear marker';
    b.onclick = () => {
      S.pin = null;
      toast('Marker removed.', 1400);
      mapOpen();
    };
    act.insertBefore(b, act.firstChild);
  }
  b.style.display = S.pin ? '' : 'none';
}
