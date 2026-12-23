// Car wash repairs

// ---- car wash repairs
function washOffer() {
  const o = S.car;
  if (!o || Math.hypot(o.x - WASH.x, o.z - WASH.z) > 12 || Math.abs(o.v) > 2.5) return null;
  if (o.wreck) return ['Too wrecked to fix', () => toast('The car wash can’t save this one.', 2600)];
  const h = hpOf(o);
  if (h >= 99.5) return null;
  const cost = Math.ceil((100 - h) * 0.5) + 5;
  return [
    `Repair car · ${money(cost)}`,
    () => {
      if (S.wanted) {
        toast('Not with the sheriff on your tail. Lose them first.', 3000);
        return;
      }
      if (S.money < cost - 0.001) {
        toast(`Repairs are ${money(cost)}. You have ${money(S.money)}.`, 2800);
        return;
      }
      S.money -= cost;
      save();
      o.hp = 100;
      hud();
      snd(300, 0.45, 'sine', 0.08);
      setTimeout(() => snd(520, 0.3), 420);
      toast('Good as new. Scrubbed, patched and buffed.', 2800);
    },
  ];
}
