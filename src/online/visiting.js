// Visiting other players' houses and lockups

// ---- visiting other players' houses and lockups: the owner has to be inside, and has to let you in
// private places are separate per owner: two players who own the same house each have their own copy
const PRIV = p => !!p && (p == 'home' || p == 'home2' || p.startsWith('h_') || p == 'lockup');
function plKey() {
  const p = S.place || '';
  if (!PRIV(p)) return p;
  let me = 'me';
  try {
    me = MP.sid || 'me';
  } catch (e) {}
  return p + '@' + (S.host || me);
}
const VIS = { req: null, pend: null, seenReq: {} };
const HOUSE_PL = { big: 'home', small: 'h_small', mid: 'h_mid', hill: 'h_hill', mansion: 'h_mansion' };
// players who own this house (or this lockup spot) and are inside it right now
function visitHosts(kind, key) {
  const out = [];
  try {
    if (!MP.peers) return out;
    for (const p of MP.peers.values()) {
      const pr = p.presence,
        g = pr && pr.g;
      if (!g || !pr.sid || g.m != 'i' || typeof g.pl != 'string') continue;
      if (
        kind == 'house' &&
        pr.ho === key &&
        (g.pl == HOUSE_PL[key] + '@' + pr.sid || (key == 'big' && g.pl == 'home2@' + pr.sid))
      )
        out.push(p);
      if (kind == 'lockup' && (pr.lk | 0) === key && g.pl == 'lockup@' + pr.sid) out.push(p);
    }
  } catch (e) {}
  return out;
}
function visitAsk(p, kind, key) {
  if (S.wanted) {
    toast('Not with the sheriff on you. Lose them first.', 2400);
    return;
  }
  const nm = clean(nameOf(p)),
    n = Date.now() % 1e9;
  VIS.req = { n, to: p.presence.sid, k: kind, key, from: MP.sid, at: Date.now() };
  VIS.pend = { n, p, kind, key, nm, at: Date.now() };
  MP.lastSent = '';
  snd(660, 0.1);
  toast(`You knock. Waiting for ${nm} to let you in…`, 3000);
}
// the door: your own place first, then "Ask to enter …" for each owner who's home
function visitDoor(kind, key, own, ownLabel) {
  const hosts = visitHosts(kind, key);
  if (!hosts.length) return own;
  const what = kind == 'house' ? 'house' : 'lockup';
  const pick = () => {
    const B = (t, id, p) =>
      `<button id="${id}"${p ? ' class="p"' : ''} style="display:block;width:100%;margin:6px 0">${t}</button>`;
    $('menub').innerHTML =
      `<h2>${kind == 'house' ? HOMES[key].n : lkSpot(key).n}</h2>` +
      (own ? B(ownLabel || own[0], 'vo', 1) : '') +
      hosts.map((p, i) => B(`Ask to enter ${clean(nameOf(p))}’s ${what}`, 'vh' + i, !own && i == 0)).join('') +
      B('Never mind', 'vx');
    if (own)
      $('vo').onclick = () => {
        dlg('menu', false);
        own[1]();
      };
    hosts.forEach(
      (p, i) =>
        ($('vh' + i).onclick = () => {
          dlg('menu', false);
          visitAsk(p, kind, key);
        }),
    );
    $('vx').onclick = () => dlg('menu', false);
    dlg('menu', true);
  };
  if (!own && hosts.length == 1)
    return [`Ask to enter ${clean(nameOf(hosts[0]))}’s ${what}`, () => visitAsk(hosts[0], kind, key)];
  return [own ? own[0] : `Ask to enter a ${what}`, pick];
}
function lkVisitOffer() {
  if (S.mode != 'walk') return null;
  for (const s of LKS) {
    if (s.dx == null || Math.hypot(S.x - s.dx, S.z - s.dz) > 2.6 || S.lockup == s.k) continue;
    const a = visitDoor('lockup', s.k, null);
    if (a) return a;
  }
  return null;
}
// what the host's lockup looks like, so a guest sees the same stations working
function lkLook() {
  return { b: (S.lkB || []).filter(b => b.l > 0).map(b => b.t), u: S.lkUp, k: S.lockup | 0 };
}
function visitEnter(pr, kind, key, look) {
  S.host = pr.sid;
  if (kind == 'house') {
    if (key == 'big') homeEnter();
    else liteEnter(key);
  } else {
    const mb = S.lkB,
      mu = S.lkUp,
      ml = S.lockup;
    try {
      S.lkB = (look && Array.isArray(look.b) ? look.b : [])
        .filter(t => LKT[t])
        .slice(0, 2)
        .map(t => ({ t, l: 1, d: 72, r: 0 }));
      S.lkUp = Object.assign({ w: 0, c: 0, m: 0, cam: 0, guard: 0, crew: 0 }, (look && look.u) || {});
      S.lockup = key;
      lkEnter();
    } finally {
      S.lkB = mb;
      S.lkUp = mu;
      S.lockup = ml;
    }
  }
  MP.lastSent = '';
  toast(`You’re in ${clean(pr.n || 'their')}’s ${kind == 'house' ? 'house' : 'lockup'}.`, 2600);
}
// guests can look around, but not touch the owner's things
const GUEST_NO = /safe|wardrobe|planning board|computer|upstairs|downstairs/i;
function guestFilter(a) {
  if (!S.host || !a) return a;
  if (/^(Go outside|Leave the lockup)/.test(a[0]))
    return [
      a[0],
      () => {
        const was = S.place;
        a[1]();
        if (was == 'lockup') {
          const s = lkSpot(VIS.key);
          if (s && s.dx != null) {
            S.x = s.dx;
            S.z = s.dz;
            S.y = ground(S.x, S.z);
            S.yaw = s.r + PI;
          }
        }
        S.host = null;
        MP.lastSent = '';
      },
    ];
  if (GUEST_NO.test(a[0])) return [a[0], () => toast('That’s not yours. You’re a guest here.', 2000)];
  return a;
}
// requests and answers ride along with each player's presence
function visitSend(o) {
  o.ho = OWN || '';
  o.lk = S.lockup | 0;
  if (VIS.req && Date.now() - VIS.req.at < 45000) o.vq = VIS.req;
  if (VIS.ans && Date.now() - VIS.ans.at < 45000) o.va = VIS.ans;
  if (VIS.pend && Date.now() - VIS.pend.at > 40000) {
    toast(`${VIS.pend.nm} didn’t answer.`, 2400);
    VIS.pend = null;
    VIS.req = null;
  }
  if (!S.place && S.host) {
    S.host = null;
  }
}
function visitRecv(p, pr) {
  const nm = clean(nameOf(p));
  // someone's asking to come in
  if (pr.vq && pr.vq.to === MP.sid && !VIS.seenReq[pr.sid + ':' + pr.vq.n]) {
    VIS.seenReq[pr.sid + ':' + pr.vq.n] = 1;
    const q = pr.vq,
      mine =
        q.k == 'house'
          ? OWN === q.key && (S.place == HOUSE_PL[q.key] || (q.key == 'big' && S.place == 'home2')) && !S.host
          : S.lockup === q.key && S.place == 'lockup' && !S.host;
    const answer = ok => {
      VIS.ans = { n: q.n, to: pr.sid, ok: ok ? 1 : 0, at: Date.now(), look: q.k == 'lockup' && ok ? lkLook() : null };
      MP.lastSent = '';
    };
    if (!mine) {
      answer(0);
      return;
    }
    if (open) {
      answer(0);
      toast(`${nm} knocked, but you were busy.`, 2600);
      return;
    }
    $('menub').innerHTML =
      `<h2>Someone’s at the door</h2><p><b>${nm}</b> wants to come into your ${q.k == 'house' ? 'house' : 'lockup'}. Let them in?</p><div class="act"><button id="vya" class="p">Let them in</button><button id="vyn">Not now</button></div>`;
    dlg('menu', true);
    snd(520, 0.12);
    setTimeout(() => snd(420, 0.12), 180);
    $('vya').onclick = () => {
      answer(1);
      dlg('menu', false);
      toast(`You let ${nm} in.`, 2000);
    };
    $('vyn').onclick = () => {
      answer(0);
      dlg('menu', false);
    };
    return;
  }
  // the answer to your knock
  const P = VIS.pend;
  if (P && pr.va && pr.va.to === MP.sid && pr.va.n === P.n && pr.sid === P.p.presence.sid) {
    VIS.pend = null;
    VIS.req = null;
    MP.lastSent = '';
    if (!pr.va.ok) {
      toast(`${P.nm} didn’t let you in.`, 2600);
      return;
    }

    if (S.mode != 'walk' || S.wanted) {
      toast(`${P.nm} let you in, but you’d already left the door.`, 2600);
      return;
    }
    VIS.key = P.key;
    visitEnter(pr, P.kind, P.key, pr.va.look);
  }
}
