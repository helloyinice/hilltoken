/* HillToken 首页 · 滚动收缩首屏驱动 · 2026-11-24
 * 依赖 DOM：#stage #screen #copy #title #ridge #sun #cue #mast .vid
 * 纯原生 JS，无构建、无依赖；由 BaseLayout 仅在首页引入。
 */
(function () {
  'use strict';

  var screenEl = document.getElementById('screen');
  var copyEl   = document.getElementById('copy');
  var titleEl  = document.getElementById('title');
  var ridge    = document.getElementById('ridge');
  var sun      = document.getElementById('sun');
  var cue      = document.getElementById('cue');
  var stage    = document.getElementById('stage');
  var stickyEl = stage.querySelector('.sticky') || stage;
  var mast     = document.getElementById('mast');
  var vids     = Array.prototype.slice.call(document.querySelectorAll('.vid'));
  if (!screenEl || !stage || !mast) return;

  var BP = 900;                       // 与 CSS 断点一致
  var narrowMode = innerWidth < BP;

  // Pick the crop from the screen shape, independently of the layout breakpoint.
  var portrait = innerHeight > innerWidth;
  var vi = Number(document.body.dataset.firstHill || 0), vidsPaused = false;
  // Switch to the time-specific opening shot without fading up from blank video.
  vids.forEach((v,i)=>{
    v.style.transition='none';
    v.classList.toggle('on', i===vi);
  });
  requestAnimationFrame(()=>requestAnimationFrame(()=>vids.forEach(v=>v.style.removeProperty('transition'))));
  var network = navigator.connection;
  var hevc = !!vids[0].canPlayType('video/mp4; codecs="hvc1.1.6.L153.B0"');
  var light = false;
  function lowBandwidth() {
    return light || network?.saveData || /2g|3g/.test(network?.effectiveType || '') ||
      (network?.downlink > 0 && network.downlink < (portrait ? 5 : 8));
  }
  function prepare(v, loadVideo) {
    var lite = lowBandwidth();
    var dir = '/media/hills/' + (lite ? (portrait ? 'v/' : '') :
      (portrait ? 'hd1/v/' : 'hd1/wide/'));
    var base = dir + v.dataset.hill;
    var poster = base + '.jpg';
    if (v.getAttribute('poster') !== poster) v.poster = poster;
    if (!loadVideo || stopped) return;
    var src = base + (!lite && hevc ? '.hevc' : '') + '.mp4' +
      (lite && portrait ? '?v=20261126b' : '');
    if (v.getAttribute('src') === src) return;
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.src = src;
  }
  function syncSources() {
    prepare(vids[vi], !stopped);
  }
  function fallback(v, slow) {
    if (!v.getAttribute('src')?.includes('/hd1/')) return;
    if (!slow && v.src.endsWith('.hevc.mp4')) hevc = false;
    else light = true;
    prepare(v, true);
    if (v === vids[vi] && !stopped && !vidsPaused) {
      segStart = Date.now();
      playVid(v);
    }
  }
  vids.forEach(function(v) {
    v.addEventListener('error', function() { fallback(v, false); });
    v.addEventListener('waiting', function() {
      var src = v.src;
      setTimeout(function() {
        if (v === vids[vi] && !stopped && !vidsPaused && !document.hidden &&
            v.src === src && v.readyState < 3) fallback(v, true);
      }, 3500);
    });
    v.addEventListener('timeupdate', function() {
      if (v !== vids[vi] || stopped || vidsPaused || document.hidden || v.currentTime < 0.9) return;
      var next = vids[(vi + 1) % vids.length];
      prepare(next, !lowBandwidth());
    });
  });

  var motion = document.querySelector('#motion');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.body.classList.add('flat','still');
    return;
  }
  var stopped = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType||'');
  function setMotion(){
    motion.textContent=stopped?'播放山景':'暂停山景';
    document.body.classList.toggle('still',!!stopped);
    if(stopped) { vids.forEach(v=>v.pause()); prepare(vids[vi], false); }
    else syncSources();
  }
  setMotion();
  motion.onclick=function(){stopped=!stopped; setMotion(); if(!stopped)playVid(vids[vi]);};
  var wantPlay = null, retryTimers = [], lastCt = -1, stalled = 0;

  // 轮播不能只依赖 timeupdate：Android Chrome 在省电 / 硬解状态下会节流甚至
  // 漏发该事件，视频 ended 后 paused=true，而旧看门狗遇到 paused 直接 return，
  // 结果就是「第一段播完停住、四段不轮」。改为三重保险：
  //   1) 300ms 轮询直接读 currentTime（完全不依赖媒体事件）
  //   2) ended 事件（浏览器一定会发）
  //   3) 单段超时（duration/ended 都失效时也能轮起来）
  // 切换节流改用时间戳，不用 setTimeout 解锁——后台定时器被延迟时不会把锁卡死。
  var lastSwitch = 0, segStart = Date.now();
  var SWITCH_GAP = 400, SEG_MAX_MS = 12000;

  function nearEnd(v) {
    if (!v) return false;
    if (v.ended) return true;
    var d = v.duration;
    return isFinite(d) && d > 0 && v.currentTime >= d - 0.85;
  }
  function advance() {
    var now = Date.now();
    if (now - lastSwitch < SWITCH_GAP) return;
    if (stopped || vidsPaused || document.body.classList.contains('flat')) return;
    activate((vi + 1) % vids.length);
  }

  function clearRetries() {
    retryTimers.forEach(function (t) { clearTimeout(t); });
    retryTimers = [];
  }

  // 单次起播：只做一次 play()，失败交给调度重试。真机上 play() 可能返回
  // NotAllowedError（自动播放策略）、AbortError（syncSources 的 load() 打断），
  // 或干脆卡在解码；静默吞掉就会永远停在 poster 那一帧。
  function tryPlay(v) {
    if(stopped)return;
    if (!v || v !== wantPlay) return;
    if (stopped || vidsPaused || document.body.classList.contains('flat') || !v.paused) return;
    v.muted = true;
    v.playsInline = true;
    try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (err) {}
  }

  // 统一播放入口：立即一次 + 资源就绪事件（全局只绑一次）+ 多次定时重试。
  // 不再只依赖 loadeddata/canplay 这两个「可能已经错过」的未来事件。
  function playVid(v) {
    if (!stopped && !v.getAttribute('src')) prepare(v,true);
    wantPlay = v;
    clearRetries();
    tryPlay(v);
    [150, 450, 1000, 2000, 3600, 6000].forEach(function (d) {
      retryTimers.push(setTimeout(function () { tryPlay(v); }, d));
    });
  }

  // 全局只绑定一次：资源就绪时补一次起播（load() 之后尤其需要）
  vids.forEach(function (v, i) {
    ['loadedmetadata', 'loadeddata', 'canplay'].forEach(function (name) {
      v.addEventListener(name, function () { if (i === vi) tryPlay(v); });
    });
  });

  // 兜底：任何一次真实手势都再试一次（应对严格的自动播放策略）
  function armGestureRetry() {
    if (armGestureRetry.bound) return;
    armGestureRetry.bound = true;
    var onGesture = function () {
      document.removeEventListener('touchend', onGesture, true);
      document.removeEventListener('pointerdown', onGesture, true);
      document.removeEventListener('click', onGesture, true);
      armGestureRetry.bound = false;
      if (!vidsPaused && !document.body.classList.contains('flat')) playVid(vids[vi]);
    };
    document.addEventListener('touchend', onGesture, true);
    document.addEventListener('pointerdown', onGesture, true);
    document.addEventListener('click', onGesture, true);
  }

  // 主保险：直接读 currentTime 推进轮播，不依赖 timeupdate / ended 是否派发
  setInterval(function () {
    if (stopped || document.hidden || vidsPaused || document.body.classList.contains('flat')) return;
    var v = vids[vi];
    if (!v) return;
    if (nearEnd(v) || Date.now() - segStart > SEG_MAX_MS) advance();
  }, 300);

  // 看门狗：paused=false 但 currentTime 长时间不动 = 解码卡在某一帧。
  // 先轻推播放位置，仍不动就重载当前段，避免整屏永远停在一张静帧。
  // 注意 ended / paused 不能在这里直接 return——那正是「播完停住」的成因。
  setInterval(function () {
    if (stopped || document.hidden || vidsPaused || document.body.classList.contains('flat')) return;
    var v = vids[vi];
    if (!v) return;
    if (nearEnd(v) || Date.now() - segStart > SEG_MAX_MS) { advance(); return; }
    if (v.paused) { playVid(v); return; }   // 播放中被意外暂停，补播
    if (v.readyState < 2) return;
    if (v.currentTime === lastCt) {
      stalled++;
      if (stalled === 1) { try { v.currentTime = v.currentTime + 0.02; } catch (err) {} }
      else if (stalled >= 3) {
        stalled = 0;
        try { v.load(); } catch (err) {}
        playVid(v);
      }
    } else { stalled = 0; }
    lastCt = v.currentTime;
  }, 1600);

  // 切后台 / bfcache 回来，Android Chrome 常把视频停在某一帧
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && !vidsPaused && !document.body.classList.contains('flat')) playVid(vids[vi]);
  });
  window.addEventListener('pageshow', function () {
    if (!vidsPaused && !document.body.classList.contains('flat')) playVid(vids[vi]);
  });

  var LEN = ridge.getTotalLength();
  ridge.style.strokeDasharray = LEN;
  ridge.style.strokeDashoffset = LEN;

  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp  = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (e0, e1, v) {
    var t = clamp((v - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  var easeInOut = function (t) {
    return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  var mix = function (a, b, t) {
    return 'rgb(' + Math.round(lerp(a[0], b[0], t)) + ',' +
                    Math.round(lerp(a[1], b[1], t)) + ',' +
                    Math.round(lerp(a[2], b[2], t)) + ')';
  };

  // 开场（压在视频上）：米白字；落定（回到纸色页）：墨色字
  var L1 = [247, 244, 236], L2 = [226, 223, 214], L3 = [196, 193, 184];
  var D1 = [20, 20, 20],    D2 = [74, 74, 72],    D3 = [123, 121, 114];

  function render(p) {
    var W = innerWidth, H = innerHeight;
    var narrow = W < 900;

    // 顶部导航：开场全透明（视频顶到页沿），滚动后纸色聚拢、字色同步转墨
    var mbg = smooth(.03, .20, p);
    var mt  = mbg;
    var mlg = smooth(.12, .30, p);
    mast.style.setProperty('--mast-bg', mbg.toFixed(3));
    mast.style.setProperty('--mast-ink', mix(L1, D1, mt));
    mast.style.setProperty('--mast-ink2', mix(L2, D2, mt));
    mast.style.setProperty('--mast-ink3', mix(L3, D3, mt));
    mast.style.setProperty('--mast-line', 'rgba(20,20,20,' + (.16 * mt).toFixed(3) + ')');
    mast.style.setProperty('--mast-scrim', (1 - smooth(.03, .20, p)).toFixed(3));
    mast.style.setProperty('--mast-shA', (1 - mt).toFixed(2));
    mast.style.setProperty('--mast-shB', (mt * .9).toFixed(2));
    mast.style.setProperty('--mast-gap', lerp(0, 16, mlg).toFixed(1) + 'px');
    mast.style.setProperty('--mast-logo-w', lerp(0, narrow ? 56 : 80, mlg).toFixed(1) + 'px');
    mast.style.setProperty('--mast-logo-op', mlg.toFixed(3));

    var maxW = 1240;
    var gutter = Math.min(Math.max(W * .04, 20), 48);
    var wrapW = Math.min(W - gutter * 2, maxW);
    var wrapLeft = (W - wrapW) / 2;
    var copyTop = narrow ? 150 : Math.min(Math.max(H * .2, 180), 220);

    // 终态：右上正方形位置，只托住 logo 本身，无边框无底色
    var finalW = narrow ? Math.min(wrapW * .7, 320) : Math.min(wrapW * .30, 340);
    var finalH = finalW;
    var finalL = wrapLeft + wrapW - finalW;
    var finalT = narrow ? H * .05 : copyTop;

    var navH = mast.offsetHeight || 116;

    if (narrow) {
      // ---- 手机：整屏视频 → 向上收成 16:9 横幅 ----
      var g  = Math.min(Math.max(W * .045, 16), 26);
      var bw = W - g * 2;
      var bh = Math.round(bw * 9 / 16);
      var bt = navH + 14;
      copyEl.style.setProperty('--copytop', Math.round(bt + bh + 26) + 'px');

      var e2 = easeInOut(clamp((p - .02) / .48, 0, 1));
      screenEl.style.width  = lerp(W, bw, e2) + 'px';
      screenEl.style.height = lerp(H, bh, e2) + 'px';
      screenEl.style.left   = lerp(0, g, e2) + 'px';
      screenEl.style.top    = lerp(0, bt, e2) + 'px';
      screenEl.style.setProperty('--symh', '100%');
      screenEl.style.setProperty('--vidop', String(1 - smooth(.90, .96, p)));

      // 文案跟着视频一起从视口下方推上来，避免收缩过程中间留一段空屏
      var pushUp = Math.max(0, H - (bt + bh + 26));
      copyEl.style.setProperty('--copyty', Math.round(lerp(pushUp, 0, smooth(.05, .58, p))) + 'px');

      titleEl.style.setProperty('--op', smooth(.30, .46, p));
      titleEl.style.setProperty('--ty', lerp(20, 0, smooth(.30, .52, p)) + 'px');
      copyEl.style.setProperty('--op2', smooth(.34, .48, p));
      copyEl.style.setProperty('--ty2', lerp(8, 0, smooth(.34, .52, p)) + 'px');
      copyEl.style.setProperty('--lowop', smooth(.42, .56, p));
      copyEl.style.setProperty('--cut', (100 - 100 * smooth(.42, .60, p)).toFixed(1) + '%');
      copyEl.style.setProperty('--lowop2', smooth(.46, .62, p));
      copyEl.style.setProperty('--lowty', lerp(18, 0, smooth(.46, .66, p)) + 'px');

      ridge.style.strokeDashoffset = LEN * (1 - smooth(.54, .82, p));
      ridge.setAttribute('stroke-width', lerp(42, 46, smooth(.72, .86, p)).toFixed(1));
      sun.style.opacity = smooth(.76, .86, p);
    } else {
      // ---- 桌面：整屏视频 → 收缩到右上，山脊成 logo ----
      var e = easeInOut(clamp(p / .88, 0, 1));
      // 一开滚就让视频上沿退到导航下方：顶部始终干净，字色才能转黑
      var baseTop = lerp(0, finalT, e);
      var lift = Math.max(0, navH * smooth(.02, .16, p) - baseTop);
      screenEl.style.width  = lerp(W, finalW, e) + 'px';
      screenEl.style.height = (lerp(H, finalH, e) - lift) + 'px';
      screenEl.style.left   = lerp(0, finalL, e) + 'px';
      screenEl.style.top    = (baseTop + lift) + 'px';

      screenEl.style.setProperty('--symh', lerp(46, 100, smooth(.68, 1, p)).toFixed(2) + '%');
      screenEl.style.setProperty('--vidop', String(1 - smooth(.83, .88, p)));

      // 标题：视频让开左半区之后才显影
      titleEl.style.setProperty('--op', smooth(.56, .64, p));
      titleEl.style.setProperty('--ty', lerp(26, 0, smooth(.56, .72, p)) + 'px');
      copyEl.style.setProperty('--op2', smooth(.60, .70, p));
      copyEl.style.setProperty('--ty2', lerp(10, 0, smooth(.60, .74, p)) + 'px');
      copyEl.style.setProperty('--lowop', smooth(.68, .82, p));
      copyEl.style.setProperty('--cut', (100 - 100 * smooth(.68, .84, p)).toFixed(1) + '%');
      copyEl.style.setProperty('--lowop2', smooth(.70, .86, p));
      copyEl.style.setProperty('--lowty', lerp(24, 0, smooth(.70, .88, p)) + 'px');

      // 山脊线：全程墨色，随滚动一笔写出
      ridge.style.strokeDashoffset = LEN * (1 - smooth(.34, .8, p));
      ridge.setAttribute('stroke-width', lerp(24, 34, smooth(.78, .92, p)).toFixed(1));
      sun.style.opacity = smooth(.84, .92, p);
    }

    document.querySelector('.ht-open').inert = p > .12;
    document.querySelector('.hill-tools').hidden = p > .12;
    document.querySelector('.ht-open').style.opacity=String(1-smooth(.01,.14,p));
    cue.style.setProperty('--cue', String(1 - smooth(0, .1, p)));
    document.body.classList.toggle('pinned', p > .92);

    var shouldPause = p > .9;
    if (shouldPause !== vidsPaused) {
      vidsPaused = shouldPause;
      if (shouldPause) vids.forEach(function (v) { v.pause(); });
      else playVid(vids[vi]);
    }
  }

  // 滚动距离 = 舞台高 - 粘性层实际高（不是 innerHeight），滚完即交棒
  function travel() {
    return Math.max(stage.offsetHeight - stickyEl.offsetHeight - stage.offsetTop, 1);
  }

  // 文案已接近一屏高时 sticky 会失灵：直接降级为落定版式。
  // 必须先摘掉 flat 再量，否则降级态本身更矮，会造成来回翻转。
  function fitMode() {
    var wasFlat = document.body.classList.contains('flat');
    document.body.classList.remove('flat');
    var h = stickyEl.offsetHeight;
    // Chrome 的地址栏 / 底部工具栏会把 innerHeight 压低约 100px；若只拿
    // innerHeight 比较，正常手机会被误判成「矮视口」，进而 display:none
    // 整个视频层——这正是移动端 Chrome 看不到视频的原因。用屏幕高度兜底，
    // 并给窄屏的竖向叙事留出余量；再加一点滞后避免地址栏收缩时反复翻转。
    var vh = Math.max(innerHeight, (screen.height || 0) * .9, 560);
    var slack = innerWidth < BP ? 140 : 8;
    var flat = h > vh + slack;
    // 滞后只用于「已经降级、且内容确实还超出视口」的情况；
    // 内容装得下（h <= vh）必须立刻恢复，否则滞后阈值会把降级态锁死。
    if (wasFlat && h > vh + slack - 40 && h > vh) flat = true;
    document.body.classList.toggle('flat', flat);
    return flat;
  }

  function progress() {
    var range = travel();
    var y = window.scrollY - stage.offsetTop;
    document.body.classList.toggle('past', y > range - 2);
    return clamp(y / range, 0, 1);
  }

  var target = 0, cur = 0, raf = null;
  function tick() {
    cur = lerp(cur, target, .16);
    if (Math.abs(cur - target) < .0005) { cur = target; render(cur); raf = null; return; }
    render(cur);
    raf = requestAnimationFrame(tick);
  }
  function kick() {
    if (document.body.classList.contains('flat')) return;
    target = progress();
    if (!raf) raf = requestAnimationFrame(tick);
  }

  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', function () {
    var n = innerWidth < BP;
    if (n !== narrowMode || portrait !== (innerHeight > innerWidth)) {
      portrait = innerHeight > innerWidth;
      narrowMode = n;
      syncSources();            // 改 <source> 后 load()，不再用固定 60ms 赌加载完成
      lastCt = -1; stalled = 0; segStart = Date.now();
      playVid(vids[vi]);        // 重试调度会覆盖 load() 的 AbortError 竞态
    }
    if (fitMode()) return;
    target = progress(); cur = target; render(cur);
    // 若首屏曾因矮视口降级而提前 return，恢复后补一次起播
    if (!vidsPaused && !wantPlay) playVid(vids[vi]);
  });

  // 字体加载完高度会变，重新判定一次降级
  window.addEventListener('load', function () {
    if (fitMode()) vids.forEach(function (v) { v.pause(); });
    else {
      target = cur = progress(); render(cur);
      if (vids[vi].paused) playVid(vids[vi]);
    }
  });

  if (fitMode()) { vids.forEach(function (v) { v.pause(); }); return; }

  // 调试定格：#static&p=0.45 / #p=1
  var m = location.hash.match(/p=([\d.]+)/);
  if (m) {
    var p = clamp(parseFloat(m[1]), 0, 1);
    if (location.hash.indexOf('static') > -1) document.body.classList.add('static');
    if (location.hash.indexOf('static') === -1) window.scrollTo(0, p * travel());
    cur = target = p;
    render(p);
  } else {
    cur = target = progress();
    render(cur);
  }

  // 四段山川：一段播完交叉淡入下一段，无限循环
  function activate(i) {
    vi = i;
    syncSources();
    lastSwitch = Date.now();
    segStart = Date.now();
    clearRetries();
    lastCt = -1; stalled = 0;
    vids.forEach(function (v, k) {
      var on = k === i;
      v.classList.toggle('on', on);
      // 只播当前段：其余段暂停，省解码开销，也避免多段事件抢切换
      if (!on && !v.paused) { try { v.pause(); } catch (err) {} }
    });
    var v = vids[i];
    // load() 之后 readyState=0 时赋值会抛错，归零交给 loadedmetadata
    try { if (v.readyState >= 1) v.currentTime = 0; } catch (err) {}
    playVid(v);
  }

  vids.forEach(function (v, i) {
    v.addEventListener('loadedmetadata', function () {
      if (i === vi) { try { v.currentTime = 0; } catch (err) {} }
    });
    // timeupdate 只作为快速通道；真机上被节流也不影响轮询兜底
    v.addEventListener('timeupdate', function () {
      if (i !== vi || vidsPaused) return;
      if (nearEnd(v)) advance();
    });
    // ended 一定会触发，是 timeupdate 漏发时最可靠的信号
    v.addEventListener('ended', function () {
      if (i !== vi || vidsPaused) return;
      advance();
    });
  });

  activate(vi);
  armGestureRetry();
})();
