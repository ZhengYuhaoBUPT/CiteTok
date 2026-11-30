// The finger and the settling animation share the same scroll position.
// Native snap must stay off, including on the frame where the finger lifts.
export function createPager(feed, { count, activeIndex, onMove, onLand, motion, signal }) {
  let drag = null;
  let destination = null;
  let frame = 0;
  let suppressTapUntil = 0;
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const height = () => feed.firstElementChild?.getBoundingClientRect().height || feed.clientHeight || 1;
  const cardTop = index => feed.children[index].offsetTop - feed.children[0].offsetTop;
  const nearest = () => count() ? clamp(Math.round(feed.scrollTop / height()), 0, count() - 1) : -1;

  function stop() {
    cancelAnimationFrame(frame);
    destination = null;
  }
  function align(index) {
    stop();
    drag = null;
    if (index >= 0 && index < count()) feed.scrollTop = cardTop(index);
    onLand(index);
  }
  function settle(index, velocity = 0) {
    stop();
    if (index < 0 || index >= count()) return;
    const from = feed.scrollTop, to = cardTop(index), distance = to - from;
    if (Math.abs(distance) <= 1 || motion.matches || document.hidden) { align(index); return; }
    onMove();
    destination = index;
    const speed = Math.max(0, Math.sign(distance) * velocity);
    const duration = clamp(180 + 160 * Math.abs(distance) / height() - 32 * speed, 140, 350);
    const slope = clamp(speed * duration / Math.abs(distance), 0, 2.6);
    const start = performance.now();
    function tick(now) {
      const t = clamp((now - start) / duration, 0, 1);
      if (t === 1) { align(index); return; }
      // Cubic Hermite: inherit the release speed and arrive with zero velocity.
      const eased = t * t * (3 - 2 * t) + slope * t * (1 - t) * (1 - t);
      feed.scrollTop = from + distance * eased;
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  function step(direction) {
    const change = direction === 'next' ? 1 : direction === 'prev' ? -1 : direction;
    if (Math.abs(change) !== 1 || !count()) return;
    const start = destination ?? nearest();
    const index = clamp(start + change, 0, count() - 1);
    if (index !== start) { drag = null; settle(index); }
  }

  function sample(y, time) {
    const samples = drag.samples;
    samples.push({y, time});
    while (samples.length > 1 && samples[0].time < time - 100) samples.shift();
  }
  function finishDrag(cancelled) {
    if (!drag) return;
    const { moving, interrupted, startTop, distance, samples, pageHeight } = drag;
    drag = null;
    if (!moving && !interrupted) return;
    suppressTapUntil = performance.now() + 300;
    const first = samples[0], last = samples[samples.length - 1];
    const elapsed = last.time - first.time;
    const velocity = elapsed >= 8 ? (first.y - last.y) / elapsed : 0;
    const far = Math.abs(distance) >= clamp(pageHeight * .095, 48, 68);
    const flick = Math.abs(distance) >= 15 && Math.abs(velocity) >= .42;
    const releaseDirection = Math.sign(distance);
    const reversing = velocity * releaseDirection < -.32;
    // A new touch can catch two cards mid-transition. In that case the next
    // stop in either direction is the adjacent visible card, not one past it.
    let origin = startTop / pageHeight;
    if (Math.abs(origin - Math.round(origin)) * pageHeight < 1.1) origin = Math.round(origin);
    let index = Math.round(origin);
    if (!cancelled && !reversing && (far || flick)) {
      index = releaseDirection > 0 ? Math.floor(origin) + 1 : Math.ceil(origin) - 1;
    }
    settle(clamp(index, 0, count() - 1), cancelled ? 0 : velocity);
  }
  feed.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) { finishDrag(true); return; }
    if (!count()) return;
    const interrupted = destination !== null;
    stop();
    const finger = e.touches[0];
    drag = { x:finger.clientX, y:finger.clientY, startTop:feed.scrollTop, pageHeight:height(),
      distance:0, samples:[], moving:false, interrupted };
    sample(finger.clientY, e.timeStamp);
    suppressTapUntil = 0;
  }, {signal, passive:true});
  feed.addEventListener('touchmove', e => {
    if (!drag || e.touches.length !== 1) return;
    const finger = e.touches[0];
    const dy = drag.y - finger.clientY, dx = drag.x - finger.clientX;
    if (!drag.moving) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
      if (Math.abs(dx) > Math.abs(dy)) { finishDrag(true); return; }
      drag.moving = true;
      onMove();
    }
    if (e.cancelable) e.preventDefault();
    drag.distance = dy;
    sample(finger.clientY, e.timeStamp);
    feed.scrollTop = drag.startTop + clamp(dy, -drag.pageHeight, drag.pageHeight);
  }, {signal, passive:false});
  feed.addEventListener('touchend', e => {
    if (drag && e.changedTouches.length) {
      const y = e.changedTouches[0].clientY;
      drag.distance = drag.y - y;
      sample(y, e.timeStamp);
    }
    finishDrag(false);
  }, {signal, passive:true});
  feed.addEventListener('touchcancel', () => finishDrag(true), {signal, passive:true});
  feed.addEventListener('click', e => {
    if (e.detail && performance.now() < suppressTapUntil) {
      e.preventDefault(); e.stopImmediatePropagation();
    }
  }, {signal, capture:true});

  let wheelAt = -Infinity, wheelTotal = 0, wheelDirection = 0, wheelTurned = false;
  feed.addEventListener('wheel', e => {
    if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaY) < Math.abs(e.deltaX) || !count()) return;
    if (e.cancelable) e.preventDefault();
    const now = performance.now(), direction = Math.sign(e.deltaY);
    if (now - wheelAt > 180 || direction !== wheelDirection) { wheelTotal = 0; wheelTurned = false; }
    wheelAt = now;
    wheelDirection = direction;
    wheelTotal += Math.abs(e.deltaY) * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? height() : 1);
    if (!wheelTurned && wheelTotal >= 38) { step(direction); wheelTurned = true; }
  }, {signal, passive:false});

  function finishMotion() {
    if (destination !== null || drag) align(destination ?? nearest());
  }
  motion.addEventListener('change', () => { if (motion.matches) finishMotion(); }, {signal});
  document.addEventListener('visibilitychange', () => { if (document.hidden) finishMotion(); }, {signal});
  signal.addEventListener('abort', stop, {once:true});
  return {
    step, align, nearest,
    realign() { align(destination ?? (drag ? nearest() : activeIndex())); },
    get moving() { return destination !== null || Boolean(drag?.moving || drag?.interrupted); }
  };
}
