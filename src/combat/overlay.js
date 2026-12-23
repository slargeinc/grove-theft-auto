// Fists, hurt flash, punch and block buttons

// ---- overlay: fists, hurt flash, punch/block buttons
const CSTY = document.createElement('style');
CSTY.textContent = `#fists{position:fixed;left:50%;bottom:-62px;width:500px;max-width:92vw;height:220px;transform:translateX(-50%);pointer-events:none;display:none;z-index:1}
#fists i{position:absolute;bottom:0;width:96px;height:124px;border-radius:46px 46px 30px 30px;background:linear-gradient(180deg,#e9c2a2,#c99a78);box-shadow:inset 0 -20px 0 #b9876a,inset 0 12px 0 #f3d6bd,0 0 0 3px #4a2f22;transition:transform .09s ease-out}
#fists .fl{left:6%;transform:rotate(16deg)}#fists .fr{right:6%;transform:rotate(-16deg)}
#fists.blk .fl{transform:translate(86px,-80px) rotate(6deg)}#fists.blk .fr{transform:translate(-86px,-80px) rotate(-6deg)}
#fists.pr .fr{transform:translate(-150px,-120px) scale(.66) rotate(-2deg)}#fists.pl .fl{transform:translate(150px,-120px) scale(.66) rotate(2deg)}
#hurt{position:fixed;inset:0;pointer-events:none;box-shadow:inset 0 0 170px 50px #d00000;opacity:0;transition:opacity .4s;z-index:1}
#fight{display:none;position:fixed;z-index:4;width:126px;height:124px;pointer-events:none}#fight button{position:absolute;pointer-events:auto;border-radius:50%;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;font-weight:900;box-shadow:inset 0 0 0 2px #14201a,0 3px 10px #0006;-webkit-tap-highlight-color:transparent}#fight #fpunch{width:66px;height:66px;right:0;bottom:0;font-size:14px}#fight #fblock{width:52px;height:52px;right:74px;bottom:2px;font-size:12px}#fight #fwpn{width:48px;height:48px;right:9px;bottom:74px;font-size:18px;background:#f3eedd}#fight #fwpn small{display:block;font-size:9px;font-weight:800;margin-top:2px;max-width:44px;overflow:hidden;white-space:nowrap}
#fpunch{background:#ffc61a;color:#14201a}#fblock{background:#e9e3cf;color:#14201a}#fblock.on{background:#2a5aa5;color:#fff}`;
document.head.appendChild(CSTY);
{
  const st = document.createElement('style');
  st.textContent = '#fists[data-w=none]{display:none!important}';
  document.head.appendChild(st);
}
const FX = document.createElement('div');
FX.id = 'fists';
FX.innerHTML = '<i class="fl"></i><i class="fr"></i>';
document.body.appendChild(FX);
const HURT = document.createElement('div');
HURT.id = 'hurt';
document.body.appendChild(HURT);
const FB = document.createElement('div');
FB.id = 'fight';
FB.innerHTML =
  '<button id="fwpn" type="button">Fists</button><button id="fblock" type="button">Block</button><button id="fpunch" type="button">Punch</button>';
document.body.appendChild(FB);
{
  const b = $('fblock'),
    on = v => {
      S.blockT = v;
      b.classList.toggle('on', !!v);
    };
  b.addEventListener('pointerdown', e => {
    e.preventDefault();
    e.stopPropagation();
    on(1);
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => on(0));
  $('fpunch').addEventListener('pointerdown', e => {
    e.preventDefault();
    e.stopPropagation();
    punch();
  });
  $('fwpn').addEventListener('pointerdown', e => {
    e.preventDefault();
    e.stopPropagation();
    if (!open) cycleWeapon();
  });
}
addEventListener('keydown', e => {
  if (!fightSpace() || open || e.repeat) return;
  if (e.code == 'KeyJ') punch();
});
cv.addEventListener('pointerdown', e => {
  if (!fightSpace() || open || e.pointerType != 'mouse') return;
  if (e.button == 0 && document.pointerLockElement == cv) punch();
  if (e.button == 2) S.blockM = 1;
});
addEventListener('pointerup', e => {
  if (e.button == 2) S.blockM = 0;
});
cv.addEventListener('contextmenu', e => e.preventDefault());
let fistT = 0,
  fistSide = 0;
