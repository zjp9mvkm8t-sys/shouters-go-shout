// 화면 크기 맞춤: 어떤 화면(맥북 16:10, 모니터 16:9 등)에서도 잘리지 않게
// 기준은 1920×1080, 남는 쪽(세로 또는 가로)은 여백으로 늘려서 채웁니다.
const app = document.getElementById('app');
function fit() {
  const s = Math.min(innerWidth / 1920, innerHeight / 1080);
  app.style.width = `${innerWidth / s}px`;
  app.style.height = `${innerHeight / s}px`;
  app.style.transform = `scale(${s})`;
}
addEventListener('resize', fit);
fit();

// 축제 웹사이트 위치 (이 레포 안의 festival 폴더)
const SITE_BASE = 'festival/';

const slides = [...document.querySelectorAll('.slide')];
const frame = document.getElementById('site');
const tabs = document.getElementById('tabs');
const openBtn = document.getElementById('openBtn');
const expandBtn = document.getElementById('expandBtn');
const body = document.body;
const pad = n => String(n).padStart(2, '0');
let current = 0;

function showRoute(route) {
  const url = `${SITE_BASE}#${route}`;
  if (!frame.src.endsWith(url)) frame.src = url;
  openBtn.href = url;
  [...tabs.children].forEach(b => b.classList.toggle('active', b.dataset.route === route));
}

function setExpanded(on) {
  body.classList.toggle('expanded', on);
  expandBtn.textContent = on ? '발표로 돌아가기' : '크게 보기';
}

function show(i) {
  current = Math.max(0, Math.min(slides.length - 1, i));
  const s = slides[current];
  slides.forEach((el, k) => el.classList.toggle('active', k === current));

  const site = s.dataset.site ? JSON.parse(s.dataset.site) : null;
  body.classList.toggle('split', !!site);
  body.classList.toggle('wide', s.classList.contains('wide'));
  body.classList.toggle('dark', s.classList.contains('dark'));
  body.classList.toggle('first', current === 0);
  if (site) {
    tabs.innerHTML = '';
    site.forEach(([label, route]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = label; b.dataset.route = route;
      b.addEventListener('click', () => showRoute(route));
      tabs.appendChild(b);
    });
    showRoute(site[0][1]);
  } else setExpanded(false);
  if (s.querySelector('#bars')) animateBars();

  document.getElementById('count').textContent = `${pad(current + 1)} / ${pad(slides.length)}`;
  document.getElementById('progress').style.width = `${((current + 1) / slides.length) * 100}%`;
  const part = s.dataset.part;
  document.querySelectorAll('#chapters button').forEach(b => {
    b.classList.toggle('active', slides[Number(b.dataset.go) - 1]?.dataset.part === part);
  });
  history.replaceState(null, '', `#${current + 1}`);
}

// 키보드 · 발표 리모컨
document.addEventListener('keydown', e => {
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); show(current + 1); }
  if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); show(current - 1); }
  if (e.key === 'Home') show(0);
  if (e.key === 'End') show(slides.length - 1);
  if (e.key === 'e' || e.key === 'E') { if (body.classList.contains('split')) setExpanded(!body.classList.contains('expanded')); }
  if (e.key === 'Escape') setExpanded(false);
  if (e.key === 'f' || e.key === 'F') {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  }
});

// 사이트를 클릭한 뒤에도 방향키가 발표로 오도록, 사이트 밖을 클릭하면 포커스 복귀
document.getElementById('deck').addEventListener('click', () => { if (document.activeElement === frame) frame.blur(); window.focus(); });
expandBtn.addEventListener('click', () => setExpanded(!body.classList.contains('expanded')));
document.querySelectorAll('#chapters button').forEach(b => b.addEventListener('click', () => show(Number(b.dataset.go) - 1)));

// 예산 (단위: 원)
const BUDGET = [
  ['무대·시설', 84400000], ['프로그램 운영', 58300000], ['출연료', 92900000], ['홍보', 43000000],
  ['굿즈·마켓', 16250000], ['운영·안전', 43220000], ['예비비 5%', 16900000, 1], ['기획·운영 대행비 10%', 33810000, 1], ['부가가치세 10%', 38880000, 1],
];
const max = Math.max(...BUDGET.map(b => b[1]));
document.getElementById('bars').innerHTML = BUDGET.map(([k, v, x]) =>
  `<div class="bar${x ? ' x' : ''}"><span>${k}</span><div class="track"><div class="fill" data-w="${(v / max) * 100}"></div></div><span class="amt">${v.toLocaleString('ko-KR')}</span></div>`).join('');
function animateBars() {
  document.querySelectorAll('.fill').forEach(f => { f.style.width = '0'; setTimeout(() => (f.style.width = f.dataset.w + '%'), 250); });
}

// 16주 과정 (9월~12월)
const WEEKS = ['주제 확정', '기획 배경 조사', '지역 조사', '특산물·장소 조사', '유사 축제·타깃', '프로그램 구성', '자료 취합', '중간 발표',
  '브랜딩·포스터', '시범 운영 준비', '시범 운영', '결과 분석·보완', '운영·예산', '홍보·웹사이트', '최종 기획서', '최종 발표'];
document.getElementById('months').innerHTML = ['9월', '10월', '11월', '12월'].map((m, mi) =>
  `<div><h5>${m}</h5><ol>${WEEKS.slice(mi * 4, mi * 4 + 4).map((t, k) =>
    `<li${t === '시범 운영' ? ' class="pilot"' : ''}><span>W${mi * 4 + k + 1}</span>${t}</li>`).join('')}</ol></div>`).join('');

// 마지막 장 QR (웹에 올렸을 때만 표시)
try {
  if (window.QRCode && location.protocol.startsWith('http')) {
    new QRCode(document.getElementById('qr'), { text: new URL(SITE_BASE, location.href).href, width: 112, height: 112, colorDark: '#15232A', colorLight: '#ffffff' });
  }
} catch (e) { /* QR 없이 진행 */ }

// 시작 화면 (주소 끝 #번호로 바로 이동 가능)
show((parseInt(location.hash.slice(1), 10) || 1) - 1);
