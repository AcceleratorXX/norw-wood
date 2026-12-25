'use strict';
{
  const $ = (id) => document.getElementById(id);

  /* ---------- стінка ---------- */
  const units = [...document.querySelectorAll('.unit')];
  const all = $('all');
  const X = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>';

  const put = (u, open) => {
    u.classList.toggle('open', open);
    u.classList.remove('ajar');
    const b = u.querySelector('.pull');
    b.setAttribute('aria-expanded', String(open));
    b.setAttribute('aria-label', (open ? 'Зачинити: ' : 'Відчинити: ') + u.dataset.n);
    u.querySelector('.niche').inert = !open;            // поки зачинено, посилання за фасадом недоступне
    all.textContent = units.every((x) => x.classList.contains('open')) ? 'Зачинити все' : 'Відчинити все';
  };
  for (const u of units) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pull'; b.innerHTML = X;
    b.addEventListener('click', () => put(u, !u.classList.contains('open')));
    u.append(b);
    put(u, false);
  }
  all.addEventListener('click', () => {
    const open = !units.every((u) => u.classList.contains('open'));
    const step = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 90;
    units.filter((u) => u.classList.contains('open') !== open).forEach((u, i) => setTimeout(() => put(u, open), i * step));
  });
  // початок: оливкова відчиняється сама, горіхова лишається прочиненою — видно, що це дверцята
  requestAnimationFrame(() => setTimeout(() => {
    put(units[0], true);
    const r = units.find((u) => u.dataset.n.includes('горіх'));
    if (!r.classList.contains('open')) r.classList.add('ajar');
  }, 250));

  /* ---------- зелена кухня: два кадри з однієї точки ---------- */
  const swap = $('swap'), zbtn = $('zbtn');
  const flip = () => {
    const on = swap.classList.toggle('on');
    zbtn.setAttribute('aria-pressed', String(on));
    zbtn.textContent = on ? 'Зачинити кухню' : 'Відчинити кухню';
  };
  zbtn.addEventListener('click', flip);
  swap.addEventListener('click', flip);

  /* ---------- ескіз ---------- */
  const GAP = 3;                       // зазор між фасадами, мм
  const D = [
    ['zelena', 'Kronospan K521 Димчастий зелений', 'linear-gradient(160deg,#66755d,#4f5e49)'],
    ['oliva', 'олива матова', 'url(img/t-oliva.webp)'],
    ['dub', 'Kronospan K361 Дуб Харбор золотий', 'url(img/t-dub.webp)'],
    ['noce', 'Cleaf Poco Noce', 'url(img/t-noce.webp)'],
    ['horikh', 'Egger H3702', 'url(img/t-horikh.webp)'],
    ['kamin', "AGT 3032 Кам'яний лофт", 'url(img/t-kamin.webp)'],
    ['shafa', 'фрезерований МДФ', 'url(img/t-shafa.webp)'],
    ['rotang', 'дерево з ротангом', 'url(img/t-rotang.webp)'],
  ];
  $('chips').innerHTML = D.map(([k, n, bg], i) => `<label title="${n}"><input type="radio" name="d" id="d-${k}" value="${i}" aria-label="${n}"${i ? '' : ' checked'}><span style="background-image:${bg}"></span></label>`).join('');

  const f = $('f'), room = $('room');
  const clamp = (v, e) => Math.min(+e.max, Math.max(+e.min, Math.round(v) || +e.min));
  const plural = (n, a, b, c) => { const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c; };
  const cut = (total, n) => Math.floor((total - GAP * (n + 1)) / n);   // ширина фасаду при n штук у ряду
  let text = '';

  const draw = () => {
    const kind = f.elements.k.value, W = clamp($('w').value, $('w')), H = clamp($('h').value, $('h'));
    const [, name, bg] = D[+f.elements.d.value];
    const box = [];                                                    // [x, y від підлоги, ширина, висота, тло]
    const row = (y, h, n, t = bg) => { const w = cut(W, n); for (let i = 0; i < n; i++) box.push([GAP + i * (w + GAP), y, w, h, t]); };
    const n = Math.max(1, Math.ceil(W / 600)), w = cut(W, n), F = (k) => `${k} ${plural(k, 'фасад', 'фасади', 'фасадів')}`;
    const dark = '#23261f';
    let sum = '', what = '';
    if (kind === 'kukhnia') {
      const up = H - 1460;                                             // цоколь 100 + низ 720 + стільниця 40 + фартух 600
      box.push([0, 0, W, 860, dark], [0, 1460, W, up, dark]);
      row(103, 714, n); box.push([0, 820, W, 40, '#3a3d35']);
      const rows = up > 900 ? 2 : 1, h = Math.floor((up - GAP * (rows + 1)) / rows);
      for (let r = 0; r < rows; r++) row(1460 + GAP + r * (h + GAP), h, n);
      sum = `${F(n)} внизу і ${n * rows} вгорі, кожен завширшки ${w} мм`; what = 'Кухня';
    } else if (kind === 'shafa') {
      box.push([0, 0, W, H, dark]);
      const split = H > 2450, low = split ? 2100 : H - 80 - GAP * 2;
      row(80 + GAP, low, n);
      if (split) row(80 + low + GAP * 2, H - 80 - low - GAP * 3, n);
      sum = `${F(split ? n * 2 : n)} завширшки ${w} мм${split ? ', угорі антресоль' : ''}`; what = 'Шафа';
    } else {
      const c = Math.max(1, Math.round(W / 700)), r = Math.round((H - 80) / 360), t = 18;
      const cw = (W - t * (c + 1)) / c, ch = (H - 80 - t * (r + 1)) / r;
      box.push([0, 0, W, H, bg]);
      for (let i = 0; i < c; i++) for (let j = 0; j < r; j++) box.push([t + i * (cw + t), 80 + t + j * (ch + t), cw, ch, 'linear-gradient(#b9bbb0,#e4e5dd 45%)']);
      sum = `${c * r} ${plural(c * r, 'комірка', 'комірки', 'комірок')} по ${Math.round(cw)} × ${Math.round(ch)} мм`; what = 'Стелаж';
    }
    room.style.setProperty('--r', W / H);
    while (room.children.length > box.length) room.lastChild.remove();
    while (room.children.length < box.length) room.append(document.createElement('div'));
    box.forEach(([x, y, bw, bh, t], i) => {
      const s = room.children[i].style;
      s.left = x / W * 100 + '%'; s.width = bw / W * 100 + '%'; s.top = (H - y - bh) / H * 100 + '%'; s.height = bh / H * 100 + '%';
      s.background = t[0] === '#' ? t : `${t} center/cover`;
      room.children[i].className = t === bg && kind !== 'stelazh' ? 'f' : '';
    });
    room.setAttribute('aria-label', `Ескіз: ${what.toLowerCase()} ${W} на ${H} мм, ${sum}`);
    $('dn').textContent = name;
    $('sum').textContent = `${what} ${W} × ${H} мм: ${sum}.`;
    text = `Вітаю! Хочу прорахунок. ${what}, ніша ${W} × ${H} мм, ${kind === 'stelazh' ? 'матеріал' : 'фасади'}: ${name}.`;
    $('mail').href = `mailto:vp.norw.wood@gmail.com?subject=${encodeURIComponent('Прорахунок: ' + what.toLowerCase())}&body=${encodeURIComponent(text)}`;
    $('msg').textContent = text;
    try { localStorage.setItem('nw-eskiz', JSON.stringify([kind, W, H, f.elements.d.value])); } catch { /* сховище вимкнено */ }
  };

  try {
    const s = JSON.parse(localStorage.getItem('nw-eskiz') || 'null');
    if (Array.isArray(s) && D[s[3]] && ['shafa', 'kukhnia', 'stelazh'].includes(s[0])) {
      f.elements.k.value = s[0]; f.elements.d.value = s[3];
      $('w').value = $('wr').value = clamp(s[1], $('w')); $('h').value = $('hr').value = clamp(s[2], $('h'));
    }
  } catch { /* зіпсований запис — лишаємо типове */ }

  for (const [a, b] of [['w', 'wr'], ['h', 'hr']]) {
    $(b).addEventListener('input', () => { $(a).value = $(b).value; draw(); });
    $(a).addEventListener('input', () => { if (+$(a).value >= +$(a).min && +$(a).value <= +$(a).max) { $(b).value = $(a).value; draw(); } });
    $(a).addEventListener('change', () => { $(a).value = $(b).value = clamp($(a).value, $(a)); draw(); });
  }
  f.addEventListener('change', draw);
  f.addEventListener('submit', (e) => e.preventDefault());
  $('direct').addEventListener('click', () => {
    navigator.clipboard?.writeText(text).then(() => { $('msg').textContent = 'Заявку скопійовано. Вставте її в Direct: ' + text; }, () => {});
  });
  draw();
}
