// 락락의 아지트 확장 오브젝트 80종 (desk.js 기본 20종과 합쳐 총 100종 벡터 SVG 소품 카탈로그)
(() => {
  'use strict';

  const f = v => Number(v).toFixed(2);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function fitInBay(bay, objW, objH, padXRatio = .09, padTopRatio = .13) {
    const padX = Math.max(8, bay.w * padXRatio);
    const padTop = Math.max(10, bay.h * padTopRatio);
    return Math.max(.12, Math.min((bay.w - padX * 2) / objW, (bay.h - padTop) / objH));
  }

  function wrap(bay, w, h, inner, shadowRx = 72, padX = .09, padTop = .13) {
    const s = fitInBay(bay, w, h, padX, padTop);
    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="${shadowRx}" ry="5.5" fill="#070403" opacity=".36" filter="url(#softBlur)"/>
        <g class="lift">${inner}</g>
      </g>
    </g>`;
  }

  const BUILDERS = {
    /* ── 1. 독서 · 문구 (11종) ─────────────────────────────────────────── */
    notebook(bay, item) {
      const a = esc(item.accent || '#4d6f60');
      return wrap(bay, 202, 174, `
        <!-- 하드커버 노트 (측면 페이지 두께 + 리본 책갈피 + 고무 밴드) -->
        <rect x="-66" y="-158" width="124" height="146" rx="9" fill="#2c3d35"/>
        <rect x="-62" y="-156" width="118" height="142" rx="7" fill="#f3ead8"/>
        <path d="M52 -152 V-18" stroke="#dfd2bc" stroke-width="1.6"/>
        <rect x="-66" y="-160" width="118" height="144" rx="8" fill="${a}"/>
        <rect x="-66" y="-160" width="18" height="144" rx="4" fill="#17241e" opacity=".32"/>
        <path d="M-48 -158 V-18" stroke="#fff6e0" stroke-opacity=".14" stroke-width="1.5"/>
        <!-- 우측 고무 밴드 & 리본 책갈피 -->
        <rect x="26" y="-160" width="9" height="144" fill="#1b2420" opacity=".76"/>
        <path d="M-4 -16 V-2 L2 -7 L8 -2 V-16 Z" fill="#cf6a52"/>
        <!-- 전면 크림 타이틀 라벨 -->
        <rect x="-38" y="-124" width="56" height="32" rx="3.5" fill="#faf2e2"/>
        <rect x="-35" y="-121" width="50" height="26" rx="2" fill="none" stroke="#d4c3a7" stroke-width="1"/>
        <path d="M-26 -110 H6 M-26 -102 H-4" stroke="#5b4d3f" stroke-width="2.4" stroke-linecap="round" opacity=".72"/>
        <!-- 앞쪽 선반 위에 자연스럽게 가로로 눕혀 놓은 육각 나무 연필 -->
        <g transform="translate(2 -6)">
          <rect x="-68" y="-4.5" width="110" height="9" rx="2.5" fill="#e5b858"/>
          <rect x="-68" y="-4.5" width="110" height="3" rx="1" fill="#f2cf7e" opacity=".6"/>
          <rect x="-78" y="-4.5" width="12" height="9" rx="2" fill="#d97f6c"/>
          <rect x="-68" y="-4.5" width="7" height="9" fill="url(#brass)"/>
          <path d="M42 -4.5 L58 0 L42 4.5 Z" fill="#f2deb8"/>
          <path d="M52 -1.6 L58 0 L52 1.6 Z" fill="#2c241d"/>
        </g>`, 84);
    },

    bookstand(bay, item) {
      const a = esc(item.accent || '#b95c44');
      return wrap(bay, 226, 190, `
        <!-- 뒤쪽 A자 목재 지지대 -->
        <path d="M-58 -154 L-98 -12 M58 -154 L98 -12" stroke="#4a2f20" stroke-width="8" stroke-linecap="round"/>
        <path d="M-61 -150 L-93 -24 M61 -150 L93 -24" stroke="#806043" stroke-width="3" stroke-linecap="round" opacity=".7"/>
        <!-- 기울어진 원목 등판 -->
        <path d="M-88 -10 L-73 -154 Q-71 -166 -58 -166 H58 Q71 -166 73 -154 L88 -10 Z" fill="#4d3221"/>
        <path d="M-82 -12 L-68 -150 Q-66 -158 -56 -158 H56 Q66 -158 68 -150 L82 -12 Z" fill="#6f4c34"/>
        <path d="M-78 -16 L-64 -148 Q-63 -153 -55 -153 H55 Q63 -153 64 -148 L78 -16 Z" fill="#805b40"/>
        <!-- 나무결 -->
        <g fill="none" stroke="#3f291a" stroke-opacity=".32" stroke-width="1.5" stroke-linecap="round">
          <path d="M-71 -42 C-58 -50 -40 -44 -22 -50 M40 -128 C54 -132 64 -128 70 -131"/>
          <path d="M-66 -75 C-50 -69 -30 -77 -12 -71 M20 -34 C40 -42 59 -38 74 -42"/>
        </g>
        <!-- 펼친 양장본: 표지, 겹친 종이, 곡면 페이지 -->
        <path d="M-74 -24 L-70 -145 Q-36 -156 0 -144 Q36 -156 70 -145 L74 -24 Q38 -37 0 -24 Q-38 -37 -74 -24 Z" fill="#542d21"/>
        <path d="M-68 -27 L-64 -141 Q-34 -151 0 -139 L0 -27 Q-34 -39 -68 -27 Z" fill="#fbf4e4"/>
        <path d="M0 -27 Q34 -39 68 -27 L64 -141 Q34 -151 0 -139 Z" fill="#f3e8d3"/>
        <path d="M-68 -27 L-64 -141 Q-34 -151 0 -139 Q34 -151 64 -141 L68 -27" fill="none" stroke="#8d775f" stroke-width="1.5" opacity=".55"/>
        <path d="M-68 -27 Q-34 -39 0 -27 Q34 -39 68 -27" fill="none" stroke="#d4c3a8" stroke-width="2.4"/>
        <path d="M0 -27 V-139" stroke="#8c755d" stroke-width="3" opacity=".7"/>
        <path d="M-60 -39 L-57 -133 M-54 -42 L-51 -130 M55 -42 L52 -131" stroke="#d7c7ad" stroke-width="1.2" opacity=".65"/>
        <path d="M-65 -29 Q-34 -41 0 -29 L0 -52 Q-34 -63 -65 -52 Z" fill="#fffaf0" opacity=".25"/>
        <!-- 왼쪽 본문 -->
        <g fill="none" stroke="#7c6a56" stroke-linecap="round">
          <path d="M-52 -126 H-14 M-52 -114 H-18 M-52 -102 H-21 M-52 -90 H-15 M-52 -78 H-24 M-52 -66 H-16" stroke-width="2.8" opacity=".62"/>
          <path d="M-52 -55 H-28" stroke-width="1.6" opacity=".42"/>
        </g>
        <!-- 오른쪽 컬러 삽화 & 캡션 -->
        <rect x="14" y="-130" width="42" height="48" rx="4" fill="#e8deca"/>
        <path d="M17 -89 Q35 -106 53 -89 V-85 H17 Z" fill="#537364"/>
        <circle cx="38" cy="-114" r="10" fill="${a}" opacity=".88"/>
        <path d="M38 -114 Q46 -116 50 -109" fill="none" stroke="#fff4df" stroke-opacity=".45" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M14 -72 H56 M14 -60 H44 M14 -48 H36" stroke="#7c6a56" stroke-width="2.5" stroke-linecap="round" opacity=".56"/>
        <!-- 앞쪽 원목 턱: 책이 떨어지지 않게 받치는 두툼한 선반 -->
        <rect x="-92" y="-22" width="184" height="22" rx="5" fill="#3f291b"/>
        <rect x="-88" y="-26" width="176" height="13" rx="4" fill="#916846"/>
        <path d="M-84 -23 H84" stroke="#ffe6bd" stroke-opacity=".26" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M-88 -4 H88" stroke="#27160d" stroke-opacity=".45" stroke-width="3"/>
        <!-- 황동 페이지 고정 클립 -->
        <g fill="#c9a262">
          <rect x="-47" y="-45" width="7" height="25" rx="3.5"/>
          <circle cx="-43.5" cy="-46" r="4.2" fill="#e2c080" stroke="#856332" stroke-width="1"/>
          <rect x="40" y="-45" width="7" height="25" rx="3.5"/>
          <circle cx="43.5" cy="-46" r="4.2" fill="#e2c080" stroke="#856332" stroke-width="1"/>
        </g>
        <circle cx="-82" cy="-17" r="2.6" fill="#c19a61"/><circle cx="82" cy="-17" r="2.6" fill="#c19a61"/>`, 88);
    },

    dictionary(bay, item) {
      const a = esc(item.accent || '#2f4557');
      return wrap(bay, 212, 162, `
        <rect x="-90" y="-44" width="180" height="44" rx="5" fill="${a}"/>
        <rect x="-82" y="-36" width="164" height="28" rx="2" fill="#f2e7d2"/>
        <rect x="-90" y="-44" width="22" height="44" rx="4" fill="#1b2b38"/>
        <rect x="-76" y="-86" width="160" height="42" rx="5" fill="#8f4538"/>
        <rect x="-66" y="-72" width="56" height="8" rx="2" fill="#f0d599" opacity=".82"/>
        <rect x="-62" y="-124" width="134" height="38" rx="5" fill="#466357"/>
        <rect x="-52" y="-112" width="44" height="6" rx="2" fill="#f2e4c4" opacity=".78"/>
        <path d="M56 -86 V-46 L63 -54 L70 -46 V-86 Z" fill="#e0ab4b"/>`, 88);
    },

    bookmarks(bay, item) {
      const a = esc(item.accent || '#cf6c53');
      return wrap(bay, 180, 188, `
        <!-- 컵 안쪽 어두운 입구 (책갈피 뒤에 배치) -->
        <ellipse cx="0" cy="-78" rx="46" ry="8" fill="#bfb29c"/>
        <ellipse cx="0" cy="-78" rx="40" ry="6" fill="#4a3c30"/>
        <!-- 3개 책갈피 전부 컵 입구(x=-38..+38) 안쪽에 완벽 수납 -->
        <g transform="translate(-18 -72) rotate(-9)">
          <rect x="-12" y="-78" width="24" height="88" rx="4" fill="#f2e7d2"/>
          <path d="M0 -56 Q6 -42 -2 -28 M0 -44 L-7 -50 M0 -36 L7 -42" fill="none" stroke="#537860" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="0" cy="-68" r="2.8" fill="#4b3d32"/>
          <path d="M0 -70 C-12 -80 -22 -72 -24 -52" fill="none" stroke="#d9a554" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M-24 -52 L-27 -40 M-24 -52 L-24 -39 M-24 -52 L-21 -40" stroke="#d9a554" stroke-width="1.8" stroke-linecap="round"/>
        </g>
        <g transform="translate(0 -72) rotate(1)">
          <rect x="-13" y="-92" width="26" height="102" rx="4" fill="${a}"/>
          <rect x="-9.5" y="-87" width="19" height="88" rx="2" fill="none" stroke="#fff4df" stroke-opacity=".38" stroke-width="1.2"/>
          <circle cx="0" cy="-78" r="2.8" fill="#fff5e0"/>
          <circle cx="0" cy="-46" r="7.5" fill="#f7d68d"/>
          <circle cx="3.2" cy="-48" r="6" fill="${a}"/>
          <path d="M-5 -28 H5" stroke="#fff4df" stroke-opacity=".65" stroke-width="1.8" stroke-linecap="round"/>
        </g>
        <g transform="translate(18 -72) rotate(9)">
          <rect x="-12" y="-74" width="24" height="84" rx="4" fill="#3a5e56"/>
          <circle cx="0" cy="-64" r="2.8" fill="#f4e7ce"/>
          <path d="M0 -48 L2 -42 L8 -40 L2 -38 L0 -32 L-2 -38 L-8 -40 L-2 -42 Z" fill="#f5d996"/>
          <path d="M0 -66 C12 -76 22 -68 24 -48" fill="none" stroke="${a}" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M24 -48 L21 -36 M24 -48 L24 -35 M24 -48 L27 -36" stroke="${a}" stroke-width="1.8" stroke-linecap="round"/>
        </g>
        <!-- 앞쪽 플루티드(세로 주름) 도자기 컵 전면 벽 -->
        <path d="M-46 -78 Q0 -70 46 -78 L38 -8 Q36 0 24 0 H-24 Q-36 0 -38 -8 Z" fill="url(#mugGrad)"/>
        <path d="M-30 -72 L-26 -4 M-10 -70 L-9 -4 M10 -70 L9 -4 M30 -72 L26 -4" stroke="#cbbba2" stroke-opacity=".42" stroke-width="2" stroke-linecap="round"/>
        <path d="M-36 -66 L-31 -12" stroke="#ffffff" stroke-opacity=".35" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M-46 -78 Q0 -70 46 -78" fill="none" stroke="#fffaf0" stroke-opacity=".65" stroke-width="2"/>`, 60);
    },

    typewriter(bay, item) {
      const a = esc(item.accent || '#4f7368');
      return wrap(bay, 214, 168, `
        <rect x="-58" y="-152" width="116" height="68" rx="3" fill="#faf2e2"/>
        <path d="M-42 -136 H24 M-42 -124 H36 M-42 -112 H14" stroke="#6c5e50" stroke-width="3" stroke-linecap="round" opacity=".7"/>
        <rect x="-78" y="-98" width="156" height="18" rx="9" fill="#232c35"/>
        <circle cx="-82" cy="-89" r="9" fill="url(#brass)"/>
        <circle cx="82" cy="-89" r="9" fill="url(#brass)"/>
        <path d="M-86 -82 H86 L96 -12 Q96 0 82 0 H-82 Q-96 0 -96 -12 Z" fill="${a}"/>
        <rect x="-74" y="-68" width="148" height="54" rx="7" fill="#1e272e" opacity=".78"/>
        <g fill="#f5ede0">
          <circle cx="-54" cy="-54" r="6"/><circle cx="-36" cy="-54" r="6"/><circle cx="-18" cy="-54" r="6"/><circle cx="0" cy="-54" r="6"/><circle cx="18" cy="-54" r="6"/><circle cx="36" cy="-54" r="6"/><circle cx="54" cy="-54" r="6"/>
          <circle cx="-45" cy="-38" r="6"/><circle cx="-27" cy="-38" r="6"/><circle cx="-9" cy="-38" r="6"/><circle cx="9" cy="-38" r="6"/><circle cx="27" cy="-38" r="6"/><circle cx="45" cy="-38" r="6"/>
          <rect x="-34" y="-26" width="68" height="7" rx="3.5"/>
        </g>`, 90);
    },

    sketchbook(bay, item) {
      const a = esc(item.accent || '#d6895a');
      return wrap(bay, 214, 166, `
        <!-- 두꺼운 하드커버 & 겹쳐진 종이 두께 -->
        <rect x="-88" y="-128" width="176" height="128" rx="7" fill="#323d48"/>
        <rect x="-82" y="-122" width="164" height="118" rx="4" fill="#e5dac6"/>
        <rect x="-80" y="-122" width="160" height="112" rx="3" fill="#faf2e2"/>
        <!-- 트윈링 금속 스프링 -->
        <g fill="none" stroke="#c8c2b6" stroke-width="3.2" stroke-linecap="round">
          <path d="M-66 -136 C-69 -136 -69 -118 -66 -118 M-58 -136 C-61 -136 -61 -118 -58 -118"/>
          <path d="M-36 -136 C-39 -136 -39 -118 -36 -118 M-28 -136 C-31 -136 -31 -118 -28 -118"/>
          <path d="M-6 -136 C-9 -136 -9 -118 -6 -118 M2 -136 C-1 -136 -1 -118 2 -118"/>
          <path d="M24 -136 C21 -136 21 -118 24 -118 M32 -136 C29 -136 29 -118 32 -118"/>
          <path d="M54 -136 C51 -136 51 -118 54 -118 M62 -136 C59 -136 59 -118 62 -118"/>
        </g>
        <!-- 수채화 풍경 일러스트 -->
        <rect x="-66" y="-108" width="132" height="72" rx="3" fill="#e9eff2"/>
        <circle cx="38" cy="-88" r="11" fill="#f0c46c"/>
        <path d="M-66 -54 Q-32 -86 2 -64 T66 -70 V-36 H-66 Z" fill="${a}" opacity=".85"/>
        <path d="M-66 -44 Q-18 -62 24 -48 T66 -52 V-36 H-66 Z" fill="#4b6b63" opacity=".82"/>
        <path d="M-64 -24 H18 M-64 -16 H-8" stroke="#857564" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>
        <!-- 우측 하단 접힌 페이지 귀퉁이 -->
        <path d="M62 -10 L80 -28 H62 Z" fill="#dfd2bc"/>`, 88);
    },

    letter(bay, item) {
      const a = esc(item.accent || '#b8483c');
      return wrap(bay, 206, 146, `
        <!-- 뒤쪽 살짝 비스듬한 엽서 -->
        <g transform="translate(10 -8) rotate(5)">
          <rect x="-68" y="-110" width="136" height="102" rx="5" fill="#e6dac6"/>
        </g>
        <!-- 메인 실링왁스 봉투 (거치대 위에 안정적으로 세움) -->
        <g transform="translate(-4 -8) rotate(-2.5)">
          <rect x="-78" y="-102" width="156" height="100" rx="6" fill="#f5ebda"/>
          <path d="M-78 -100 L0 -42 L78 -100" fill="none" stroke="#d1c0a5" stroke-width="3"/>
          <path d="M-78 -2 L-24 -48 M78 -2 L24 -48" stroke="#dfd1ba" stroke-width="2.5"/>
          <circle cx="0" cy="-44" r="15" fill="${a}"/>
          <circle cx="0" cy="-44" r="10" fill="none" stroke="#f5d9c6" stroke-opacity=".45" stroke-width="1.5"/>
        </g>
        <!-- 황동 편지 거치대 베이스 (바닥 밀착) -->
        <rect x="-86" y="-10" width="172" height="10" rx="4" fill="url(#brass)"/>
        <rect x="-82" y="-14" width="164" height="5" rx="2.5" fill="#9c7542" opacity=".7"/>`, 86);
    },

    notepad(bay, item) {
      const a = esc(item.accent || '#e8c468');
      return wrap(bay, 182, 168, `
        <!-- 두꺼운 종이 뭉치 밑받침(측면 두께감) -->
        <rect x="-66" y="-138" width="132" height="138" rx="6" fill="#d9cbb3"/>
        <rect x="-66" y="-144" width="132" height="138" rx="5" fill="#f7eedc"/>
        <!-- 상단 컬러 제본 헤더 -->
        <rect x="-66" y="-144" width="132" height="24" rx="5" fill="${a}"/>
        <path d="M-66 -122 H66" stroke="#b59445" stroke-opacity=".4" stroke-width="2"/>
        <!-- 체크리스트 & 메모 줄 -->
        <g stroke="#7d6b58" stroke-width="2.6" stroke-linecap="round" opacity=".7">
          <rect x="-48" y="-104" width="10" height="10" rx="2" fill="none"/><path d="M-30 -99 H44"/>
          <rect x="-48" y="-82" width="10" height="10" rx="2" fill="none"/><path d="M-30 -77 H36"/>
          <rect x="-48" y="-60" width="10" height="10" rx="2" fill="none"/><path d="M-30 -55 H42"/>
          <path d="M-47 -99 L-44 -96 L-39 -103" stroke="#537a5e" stroke-width="2.4"/>
          <path d="M-47 -77 L-44 -74 L-39 -81" stroke="#537a5e" stroke-width="2.4"/>
        </g>
        <!-- 살짝 말린 우하단 귀퉁이 -->
        <path d="M40 -6 L66 -32 H40 Z" fill="#e2d5bf"/>`, 70);
    },

    clipboard(bay, item) {
      const a = esc(item.accent || '#7c563a');
      return wrap(bay, 178, 188, `
        <!-- 원목 보드 & 하단 두께 -->
        <rect x="-66" y="-164" width="132" height="164" rx="10" fill="#5e3e28"/>
        <rect x="-66" y="-166" width="132" height="160" rx="9" fill="${a}"/>
        <!-- 겹쳐 꽂힌 종이 2장 -->
        <rect x="-50" y="-144" width="104" height="132" rx="3" fill="#e8dcc8"/>
        <rect x="-52" y="-148" width="104" height="132" rx="3" fill="#faf2e2"/>
        <!-- 황동 클립 & 고리 -->
        <circle cx="0" cy="-174" r="7" fill="none" stroke="url(#brass)" stroke-width="3.5"/>
        <rect x="-30" y="-172" width="60" height="24" rx="6" fill="url(#brass)"/>
        <rect x="-22" y="-154" width="44" height="4" rx="2" fill="#5e4326" opacity=".45"/>
        <!-- 종이 위 에디토리얼 메모 -->
        <path d="M-36 -124 H18" stroke="#473c33" stroke-width="4" stroke-linecap="round"/>
        <path d="M-36 -106 H36 M-36 -90 H28 M-36 -74 H34 M-36 -58 H16" stroke="#786959" stroke-width="2.8" stroke-linecap="round" opacity=".68"/>
        <rect x="-36" y="-42" width="72" height="14" rx="3" fill="#e8c88c" opacity=".42"/>`, 66);
    },

    stamps(bay, item) {
      const a = esc(item.accent || '#b5463b');
      return wrap(bay, 224, 146, `
        <!-- 뒤쪽 도장이 찍힌 빈티지 크림 엽서 카드 -->
        <g transform="translate(-8 -12) rotate(-4)">
          <rect x="-64" y="-92" width="92" height="72" rx="4" fill="#f5ebda"/>
          <circle cx="-16" cy="-64" r="14" fill="none" stroke="${a}" stroke-opacity=".75" stroke-width="2.2" stroke-dasharray="3 2"/>
          <circle cx="-16" cy="-64" r="8" fill="none" stroke="${a}" stroke-opacity=".65" stroke-width="1.4"/>
          <path d="M-46 -42 H14 M-46 -34 H4" stroke="#857462" stroke-opacity=".5" stroke-width="2.2" stroke-linecap="round"/>
        </g>
        <!-- 좌측 2.5D 메탈 틴 스탬프 잉크패드 (뒤로 젖힌 힌지 뚜껑 + 쿠션 패드) -->
        <g transform="translate(-44 0)">
          <path d="M-44 -20 L-38 -52 Q-37 -56 -32 -56 H32 Q37 -56 38 -52 L44 -20 Z" fill="#3a4754" stroke="#fff4df" stroke-opacity=".18" stroke-width="1.2"/>
          <path d="M-34 -48 H34" stroke="#fff4df" stroke-opacity=".22" stroke-width="1.6" stroke-linecap="round"/>
          <rect x="-48" y="-20" width="96" height="20" rx="5" fill="#2a3540" stroke="#fff4df" stroke-opacity=".16" stroke-width="1.2"/>
          <rect x="-42" y="-26" width="84" height="10" rx="4" fill="${a}"/>
          <path d="M-34 -24 H24" stroke="#fff4e0" stroke-opacity=".26" stroke-width="2" stroke-linecap="round"/>
          <rect x="-12" y="-8" width="24" height="4" rx="2" fill="url(#brass)"/>
        </g>
        <!-- 우측 클래식 크래프트 우드 블록 스탬프 (손잡이 홈 + 고무판) -->
        <g transform="translate(50 0)">
          <rect x="-36" y="-8" width="72" height="8" rx="2" fill="${a}"/>
          <rect x="-38" y="-15" width="76" height="8" rx="2" fill="#e6d6bc"/>
          <!-- 손가락 홈이 파인 월넛 우드 블록 -->
          <path d="M-38 -15 H38 V-32 Q30 -36 30 -44 Q30 -52 38 -56 V-68 Q38 -74 30 -74 H-30 Q-38 -74 -38 -68 V-56 Q-30 -52 -30 -44 Q-30 -36 -38 -32 Z" fill="#8f623f"/>
          <path d="M-32 -69 H32" stroke="#fff4df" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"/>
          <path d="M-26 -44 H26" stroke="#5c3b23" stroke-opacity=".42" stroke-width="2.4" stroke-linecap="round"/>
          <!-- 상단 각인 라벨 -->
          <rect x="-22" y="-62" width="44" height="11" rx="2" fill="#6b462b" opacity=".55"/>
        </g>
        <!-- 우측 앞 미니 황동 실링 스탬프 -->
        <g transform="translate(94 0)">
          <rect x="-12" y="-7" width="24" height="7" rx="2" fill="url(#brass)"/>
          <path d="M-5 -7 L-7 -30 Q-9 -44 0 -46 Q9 -44 7 -30 L5 -7 Z" fill="#6b442b"/>
          <ellipse cx="-2" cy="-36" rx="2.5" ry="6" fill="#fff4df" opacity=".18"/>
        </g>`, 94);
    },

    pencils(bay, item) {
      const a = esc(item.accent || '#4e6f63');
      return wrap(bay, 180, 188, `
        <!-- 컵 안쪽 어두운 입구 (연필 뒤에 배치) -->
        <ellipse cx="0" cy="-84" rx="46" ry="8.5" fill="#3a544b"/>
        <ellipse cx="0" cy="-84" rx="40" ry="6.2" fill="#23332d"/>
        <!-- 5자루 색연필: 전부 컵 입구(x=-36..+36) 안쪽에서 출발해 절대 컵 벽을 뚫지 않음 -->
        <g transform="translate(-22 -80) rotate(-11)">
          <rect x="-5" y="-64" width="10" height="76" rx="1.5" fill="#e5b858"/>
          <rect x="-5" y="-64" width="3.2" height="76" fill="#f3cf7c" opacity=".55"/>
          <path d="M-5 -64 L0 -80 L5 -64 Z" fill="#f3dfb9"/>
          <path d="M-2 -74 L0 -80 L2 -74 Z" fill="#cf8f1e"/>
        </g>
        <g transform="translate(-10 -80) rotate(-4)">
          <rect x="-5" y="-76" width="10" height="88" rx="1.5" fill="#cf6a52"/>
          <rect x="-5" y="-76" width="3.2" height="88" fill="#e28770" opacity=".45"/>
          <path d="M-5 -76 L0 -92 L5 -76 Z" fill="#f3dfb9"/>
          <path d="M-2 -86 L0 -92 L2 -86 Z" fill="#a83f2c"/>
        </g>
        <g transform="translate(2 -80) rotate(2)">
          <rect x="-5" y="-72" width="10" height="84" rx="1.5" fill="#598299"/>
          <rect x="-5" y="-72" width="3.2" height="84" fill="#7aa3b8" opacity=".45"/>
          <path d="M-5 -72 L0 -88 L5 -72 Z" fill="#f3dfb9"/>
          <path d="M-2 -82 L0 -88 L2 -82 Z" fill="#33586e"/>
        </g>
        <g transform="translate(14 -80) rotate(8)">
          <rect x="-5" y="-66" width="10" height="78" rx="1.5" fill="#7c9c72"/>
          <rect x="-5" y="-66" width="3.2" height="78" fill="#9ab88f" opacity=".45"/>
          <path d="M-5 -66 L0 -82 L5 -66 Z" fill="#f3dfb9"/>
          <path d="M-2 -76 L0 -82 L2 -76 Z" fill="#46663d"/>
        </g>
        <g transform="translate(24 -80) rotate(12)">
          <rect x="-4.8" y="-56" width="9.6" height="68" rx="1.5" fill="#9c7399"/>
          <path d="M-4.8 -56 L0 -71 L4.8 -56 Z" fill="#f3dfb9"/>
          <path d="M-1.9 -65 L0 -71 L1.9 -65 Z" fill="#6b4768"/>
        </g>
        <!-- 앞쪽 도자기 연필꽂이 전면 벽 (연필 하단을 완벽히 가려 물리적으로 자연스러움) -->
        <path d="M-46 -84 Q0 -76 46 -84 L41 -12 Q40 0 26 0 H-26 Q-40 0 -41 -12 Z" fill="${a}"/>
        <!-- 하단 크림 세라믹 디핑 + 입체 광택/그림자 -->
        <path d="M-42 -26 Q0 -21 42 -26 L41 -12 Q40 0 26 0 H-26 Q-40 0 -41 -12 Z" fill="#efe6d6" opacity=".88"/>
        <path d="M22 -80 L46 -84 L41 -12 Q40 0 26 0 H18 Z" fill="#0d1713" opacity=".16"/>
        <path d="M-34 -72 L-31 -14" stroke="#ffffff" stroke-opacity=".28" stroke-width="4" stroke-linecap="round"/>
        <path d="M-46 -84 Q0 -76 46 -84" fill="none" stroke="#fff6e0" stroke-opacity=".42" stroke-width="2"/>`, 60);
    },

    /* ── 2. 작업 · 테크 (11종) ─────────────────────────────────────────── */
    lingodock(bay, item) {
      const a = esc(item.accent || '#2dd4bf');
      return wrap(bay, 226, 178, `
        <!-- 황동 도크 받침 & 목 -->
        <rect x="-50" y="-9" width="100" height="9" rx="4.5" fill="url(#brass)"/>
        <rect x="-42" y="-3" width="84" height="3" rx="1.5" fill="#4f371b" opacity=".32"/>
        <rect x="-11" y="-26" width="22" height="19" rx="3" fill="#1e302c"/>
        <!-- 다크 에메랄드 미니 디스플레이 바디 -->
        <rect x="-96" y="-146" width="192" height="124" rx="12" fill="#192e29"/>
        <rect x="-95" y="-145" width="190" height="122" rx="11.5" fill="none" stroke="#fff4df" stroke-opacity=".2" stroke-width="1.2"/>
        <!-- 내부 강의 영상 화면 -->
        <rect x="-86" y="-136" width="172" height="104" rx="7" fill="#091f1b"/>
        <ellipse cx="28" cy="-94" rx="48" ry="34" fill="#185c4e" opacity=".36"/>
        <!-- 좌상단 강의 슬라이드 타이틀 -->
        <rect x="-74" y="-124" width="32" height="4.5" rx="2.2" fill="${a}" opacity=".9"/>
        <rect x="-74" y="-113" width="66" height="6.5" rx="3" fill="#f5f2e8" opacity=".88"/>
        <rect x="-74" y="-102" width="44" height="5" rx="2.5" fill="#f5f2e8" opacity=".46"/>
        <!-- 반투명 이중 자막 오버레이 카드 -->
        <rect x="-68" y="-84" width="136" height="36" rx="7" fill="#05110e" fill-opacity=".82" stroke="${a}" stroke-opacity=".46" stroke-width="1.4"/>
        <rect x="-46" y="-75" width="92" height="4.2" rx="2.1" fill="#c2d6d1" opacity=".72"/>
        <rect x="-56" y="-64" width="112" height="7" rx="3.5" fill="#f8f7f2"/>
        <!-- 영상 재생 프로그레스 바 & CC 뱃지 -->
        <rect x="-76" y="-40" width="120" height="4" rx="2" fill="#1c3b34"/>
        <rect x="-76" y="-40" width="76" height="4" rx="2" fill="${a}"/>
        <circle cx="0" cy="-38" r="3.6" fill="#f8f7f2"/>
        <rect x="52" y="-45" width="24" height="13" rx="3.5" fill="#12362e" stroke="${a}" stroke-opacity=".6" stroke-width="1"/>
        <text x="64" y="-35.5" text-anchor="middle" font-size="8.2" font-weight="800" font-family="var(--sans)" fill="${a}">CC</text>
        <!-- 유리 대각선 광택 -->
        <path d="M-86 -136 H-54 L-76 -32 H-86 Z" fill="#ffffff" opacity=".045"/>
        <!-- LingoDock 시그니처 듀얼 말풍선 엠블럼 (우상단 플로팅) -->
        <g transform="translate(52 -168)">
          <rect x="0" y="0" width="54" height="54" rx="13" fill="#0a201c" stroke="#225e50" stroke-width="1.8"/>
          <circle cx="44" cy="10" r="3.4" fill="#fcd34d"/>
          <!-- 크림 원문 말풍선 -->
          <path d="M8 13c0-3.3 2.7-6 6-6h16c3.3 0 6 2.7 6 6v11c0 3.3-2.7 6-6 6h-8l-6 5v-5h-2c-3.3 0-6-2.7-6-6V13z" fill="#f8f7f2"/>
          <rect x="13" y="13.5" width="15" height="3.2" rx="1.6" fill="#0e342c"/>
          <rect x="13" y="19.5" width="10" height="2.8" rx="1.4" fill="#0e342c" opacity=".62"/>
          <!-- 민트 번역 말풍선 -->
          <path d="M22 25c0-3.3 2.7-6 6-6h12c3.3 0 6 2.7 6 6v10c0 3.3-2.7 6-6 6h-2v5l-7-5h-3c-3.3 0-6-2.7-6-6V25z" fill="${a}" stroke="#071815" stroke-width="2.4" stroke-linejoin="round"/>
          <rect x="27" y="25.5" width="14" height="3.2" rx="1.6" fill="#0a2d26"/>
          <rect x="27" y="31.5" width="9" height="2.8" rx="1.4" fill="#0a2d26" opacity=".7"/>
        </g>`, 92);
    },

    tablet(bay, item) {
      const a = esc(item.accent || '#68a69a');
      return wrap(bay, 210, 168, `
        <rect x="-86" y="-150" width="172" height="130" rx="12" fill="url(#phoneBody)"/>
        <rect x="-78" y="-142" width="156" height="114" rx="7" fill="#172230"/>
        <rect x="-66" y="-128" width="68" height="44" rx="5" fill="${a}" opacity=".9"/>
        <rect x="10" y="-128" width="54" height="44" rx="5" fill="#29394d"/>
        <rect x="-66" y="-76" width="130" height="36" rx="5" fill="#233245"/>
        <path d="M-38 -4 L-24 -20 H24 L38 -4 Z" fill="url(#brass)"/>
        <!-- 스탠드 앞 바닥에 가로로 단정히 놓인 스타일러스 펜슬 -->
        <g transform="translate(0 -4)">
          <rect x="-58" y="-4" width="104" height="8" rx="4" fill="#f4eee2"/>
          <path d="M46 -4 L58 0 L46 4 Z" fill="#cfd6dc"/>
          <path d="M54 -1.4 L58 0 L54 1.4 Z" fill="#636f7a"/>
          <rect x="-46" y="-4" width="4" height="8" fill="#d5cfc2"/>
        </g>`, 86);
    },

    monitor(bay, item) {
      const a = esc(item.accent || '#e0a958');
      return wrap(bay, 224, 174, `
        <rect x="-32" y="-8" width="64" height="8" rx="3" fill="#cfc7b8"/>
        <rect x="-10" y="-34" width="20" height="28" fill="#b5aea0"/>
        <rect x="-98" y="-156" width="196" height="126" rx="10" fill="url(#phoneBody)"/>
        <rect x="-90" y="-148" width="180" height="108" rx="5" fill="#131c28"/>
        <circle cx="-54" cy="-94" r="24" fill="${a}" opacity=".85"/>
        <rect x="-14" y="-120" width="86" height="12" rx="4" fill="#dce6ec" opacity=".78"/>
        <rect x="-14" y="-98" width="64" height="8" rx="3" fill="#dce6ec" opacity=".42"/>
        <rect x="-14" y="-82" width="76" height="8" rx="3" fill="#dce6ec" opacity=".32"/>
        <rect x="-14" y="-66" width="44" height="14" rx="4" fill="${a}" opacity=".6"/>`, 84);
    },

    keyboard(bay, item) {
      const a = esc(item.accent || '#d67e5c');
      const cap = (x, y, w, h, fill = '#f4ebda') => `
        <g>
          <rect x="${x}" y="${y + 1.6}" width="${w}" height="${h}" rx="2.4" fill="#9a8c77" opacity=".8"/>
          <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.4" fill="${fill}"/>
          <path d="M${x + 2} ${y + 1.2} H${x + w - 2}" stroke="#fffaf0" stroke-opacity=".72" stroke-width=".9" stroke-linecap="round"/>
          <path d="M${x + 1.6} ${y + h - 1.4} H${x + w - 1.6}" stroke="#6f6455" stroke-opacity=".32" stroke-width="1" stroke-linecap="round"/>
        </g>`;
      const rows = [
        { y: -126, widths: [12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12] },
        { y: -109, widths: [16, 12, 12, 8, 12, 12, 12, 12, 12, 12, 12, 12, 12] },
        { y: -92, widths: [26, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12] },
        { y: -75, widths: [28, 12, 12, 12, 12, 12, 12, 12, 12, 12, 24] },
        { y: -58, widths: [14, 14, 14, 84, 14, 14, 14] }
      ];
      let caps = '';
      rows.forEach((row, ri) => {
        let x = -90;
        row.widths.forEach((w, ki) => {
          let fill = '#f4ebda';
          if ((ri === 0 && ki === 0) || (ri === 2 && ki === row.widths.length - 1)) fill = a;
          else if (ri === 4 && ki >= 4) fill = '#7b91a2';
          else if ((ri === 1 && ki === 0) || (ri === 3 && (ki === 0 || ki === row.widths.length - 1))) fill = '#d6c9b4';
          else if (ri === 4 && ki === 3) fill = '#e7d7bf';
          else if ((ki + ri) % 5 === 0) fill = '#e8decc';
          caps += cap(x, row.y, w, 11, fill);
          x += w + 2;
        });
      });
      return wrap(bay, 232, 158, `
        <!-- 금속 USB 케이블 -->
        <path d="M-86 -130 C-110 -144 -120 -122 -102 -118 C-88 -115 -88 -134 -106 -140" fill="none" stroke="#4a5663" stroke-width="3.2" stroke-linecap="round"/>
        <rect x="-84" y="-133" width="16" height="8" rx="2.5" transform="rotate(-12 -76 -129)" fill="#b8985e"/>
        <!-- 하단 두께 & 고무 패드 -->
        <rect x="-84" y="-3" width="26" height="3" rx="1.5" fill="#7b6f61"/>
        <rect x="58" y="-3" width="26" height="3" rx="1.5" fill="#7b6f61"/>
        <rect x="-104" y="-24" width="208" height="25" rx="9" fill="#c9bda9"/>
        <rect x="-104" y="-140" width="208" height="121" rx="12" fill="#e7dece"/>
        <rect x="-100" y="-136" width="200" height="111" rx="9" fill="none" stroke="#fffaf0" stroke-opacity=".66" stroke-width="1.3"/>
        <rect x="-96" y="-131" width="192" height="88" rx="7" fill="#222b35"/>
        <rect x="-96" y="-43" width="192" height="4" fill="#fff4df" opacity=".16"/>
        <!-- 5열 기계식 키캡: 행마다 다른 폭의 모디파이어 키 -->
        ${caps}
        <!-- 프론트 리핏 & 황동 배지 -->
        <rect x="-14" y="-18" width="28" height="5" rx="2.5" fill="#b7975f"/>
        <circle cx="-82" cy="-15" r="2.2" fill="${a}"/>
        <path d="M-72 -15 H-22 M22 -15 H72" stroke="#8d7d68" stroke-opacity=".36" stroke-width="1.3" stroke-linecap="round"/>
        <circle cx="89" cy="-131" r="4.5" fill="#b7975f" stroke="#78623e" stroke-width="1"/>
        <circle cx="89" cy="-131" r="1.8" fill="${a}"/>`, 92);
    },

    polaroid(bay, item) {
      const a = esc(item.accent || '#cf624c');
      return wrap(bay, 198, 174, `
        <rect x="-78" y="-142" width="156" height="114" rx="14" fill="#f3ebd9"/>
        <rect x="-78" y="-44" width="156" height="44" rx="8" fill="#232c37"/>
        <rect x="-52" y="-24" width="104" height="8" rx="3" fill="#0d1219"/>
        <rect x="-4" y="-142" width="8" height="98" fill="${a}"/>
        <circle cx="0" cy="-86" r="32" fill="#1d2530" stroke="#d7cebd" stroke-width="4"/>
        <circle cx="0" cy="-86" r="18" fill="#0e141e"/>
        <circle cx="-6" cy="-92" r="5" fill="#b4dce8" opacity=".7"/>
        <rect x="-64" y="-128" width="28" height="18" rx="4" fill="#242e3b"/>
        <circle cx="52" cy="-118" r="9" fill="${a}"/>`, 78);
    },

    projector(bay, item) {
      const a = esc(item.accent || '#d69952');
      return wrap(bay, 210, 146, `
        <rect x="-86" y="-88" width="172" height="82" rx="14" fill="url(#mugGrad)"/>
        <rect x="-86" y="-88" width="172" height="28" rx="10" fill="#d9cfbd"/>
        <circle cx="34" cy="-46" r="28" fill="#1c2531" stroke="url(#brass)" stroke-width="3.5"/>
        <circle cx="34" cy="-46" r="16" fill="#0e141e"/>
        <circle cx="28" cy="-52" r="5" fill="#bfe6f2" opacity=".75"/>
        <g fill="#594e43" opacity=".45">
          <circle cx="-60" cy="-54" r="3.5"/><circle cx="-46" cy="-54" r="3.5"/><circle cx="-32" cy="-54" r="3.5"/>
          <circle cx="-60" cy="-40" r="3.5"/><circle cx="-46" cy="-40" r="3.5"/><circle cx="-32" cy="-40" r="3.5"/>
        </g>
        <circle cx="-60" cy="-74" r="4" fill="${a}"/>
        <rect x="-68" y="-6" width="22" height="6" rx="2" fill="#252f3a"/>
        <rect x="46" y="-6" width="22" height="6" rx="2" fill="#252f3a"/>`, 84);
    },

    calculator(bay, item) {
      const a = esc(item.accent || '#cf6b4e');
      return wrap(bay, 166, 180, `
        <!-- 하단 입체 베벨 & 바디 -->
        <rect x="-60" y="-158" width="120" height="158" rx="13" fill="#1b222a"/>
        <rect x="-60" y="-162" width="120" height="156" rx="12" fill="#2c3642"/>
        <rect x="-59" y="-161" width="118" height="154" rx="11.5" fill="none" stroke="#fff4df" stroke-opacity=".14" stroke-width="1.2"/>
        <!-- LCD 디스플레이 & 숫자 -->
        <rect x="-46" y="-148" width="92" height="34" rx="5" fill="#b4c4ae"/>
        <rect x="-46" y="-148" width="92" height="6" rx="3" fill="#899983" opacity=".35"/>
        <text x="38" y="-124" text-anchor="end" font-size="18" font-weight="700" font-family="var(--sans)" fill="#243122">2026</text>
        <!-- 기계식 둥근 키캡 -->
        <g fill="#f2eadb">
          <circle cx="-32" cy="-92" r="9.5"/><circle cx="-10" cy="-92" r="9.5"/><circle cx="12" cy="-92" r="9.5"/><circle cx="34" cy="-92" r="9.5" fill="${a}"/>
          <circle cx="-32" cy="-66" r="9.5"/><circle cx="-10" cy="-66" r="9.5"/><circle cx="12" cy="-66" r="9.5"/><circle cx="34" cy="-66" r="9.5" fill="#d9ab59"/>
          <circle cx="-32" cy="-40" r="9.5"/><circle cx="-10" cy="-40" r="9.5"/><circle cx="12" cy="-40" r="9.5"/><rect x="24.5" y="-49.5" width="19" height="40" rx="9" fill="${a}"/>
          <rect x="-41.5" y="-24" width="41" height="14" rx="7"/><circle cx="12" cy="-17" r="7.5"/>
        </g>`, 60);
    },

    gameboy(bay, item) {
      const a = esc(item.accent || '#a83c5c');
      return wrap(bay, 162, 184, `
        <!-- 입체 하단 엣지 & 클래식 바디 -->
        <path d="M-54 -162 H54 Q62 -162 62 -154 V-22 Q62 0 40 0 H-54 Q-62 0 -62 -8 V-154 Q-62 -162 -54 -162 Z" fill="#c7c0b0"/>
        <path d="M-54 -166 H54 Q62 -166 62 -158 V-26 Q62 -4 40 -4 H-54 Q-62 -4 -62 -12 V-158 Q-62 -166 -54 -166 Z" fill="#e5dfd0"/>
        <!-- 베젤 & 도트 LCD 화면 -->
        <rect x="-48" y="-152" width="96" height="72" rx="7" fill="#525965"/>
        <rect x="-36" y="-142" width="72" height="52" rx="3" fill="#8ca36a"/>
        <!-- 화면 속 미니 레트로 픽셀 풍경 -->
        <rect x="-36" y="-102" width="72" height="12" fill="#5b6e44" opacity=".65"/>
        <rect x="-18" y="-114" width="10" height="12" fill="#3a4a2a" opacity=".75"/>
        <rect x="8" y="-128" width="14" height="6" rx="2" fill="#b7cc94" opacity=".7"/>
        <circle cx="-41.5" cy="-122" r="3" fill="#e05344"/>
        <!-- 정통 십자키 (D-Pad) -->
        <g fill="#242a32">
          <rect x="-34" y="-64" width="12" height="32" rx="2.5"/>
          <rect x="-44" y="-54" width="32" height="12" rx="2.5"/>
          <circle cx="-28" cy="-48" r="3.5" fill="#38404a"/>
        </g>
        <!-- A / B 버튼 -->
        <circle cx="22" cy="-42" r="8" fill="${a}"/>
        <circle cx="41" cy="-52" r="8" fill="${a}"/>
        <!-- SELECT / START & 스피커 슬릿 -->
        <rect x="-16" y="-20" width="14" height="4.2" rx="2.1" transform="rotate(-24 -9 -18)" fill="#7c7d82"/>
        <rect x="4" y="-20" width="14" height="4.2" rx="2.1" transform="rotate(-24 11 -18)" fill="#7c7d82"/>
        <g stroke="#9b9485" stroke-width="2" stroke-linecap="round">
          <path d="M32 -22 L40 -14 M38 -24 L46 -16 M44 -26 L52 -18"/>
        </g>`, 60);
    },

    mic(bay, item) {
      const a = esc(item.accent || '#d6a45c');
      return wrap(bay, 168, 188, `
        <!-- 무게감 있는 원형 데스크 스탠드 베이스 -->
        <ellipse cx="0" cy="-6" rx="46" ry="9" fill="#1e2630"/>
        <ellipse cx="0" cy="-10" rx="44" ry="7.5" fill="#323d4a" stroke="#fff4df" stroke-opacity=".16" stroke-width="1.2"/>
        <rect x="-7" y="-58" width="14" height="48" rx="3" fill="url(#brass)"/>
        <rect x="-11" y="-56" width="22" height="8" rx="3" fill="#2c3642"/>
        <!-- U-프레임 요크 & 양측 황동 고정 나사 -->
        <path d="M-42 -114 V-82 A42 36 0 0 0 42 -82 V-114" fill="none" stroke="url(#brass)" stroke-width="5.5" stroke-linecap="round"/>
        <circle cx="-42" cy="-112" r="6" fill="url(#brass)" stroke="#5e4322" stroke-width="1.2"/>
        <circle cx="42" cy="-112" r="6" fill="url(#brass)" stroke="#5e4322" stroke-width="1.2"/>
        <!-- 브로드캐스트 컨덴서 마이크 본체 & 메쉬 그릴 -->
        <rect x="-30" y="-170" width="60" height="96" rx="30" fill="#2b3542" stroke="#fff4df" stroke-opacity=".16" stroke-width="1.3"/>
        <path d="M-30 -116 H30" stroke="url(#brass)" stroke-width="4"/>
        <!-- 상단 메쉬 그릴 입체 하이라이트 -->
        <path d="M-28 -118 V-140 A28 28 0 0 1 28 -140 V-118 Z" fill="#435060"/>
        <g stroke="${a}" stroke-opacity=".55" stroke-width="2">
          <path d="M-22 -152 H22 M-26 -142 H26 M-27 -132 H27 M-26 -122 H26"/>
          <path d="M-12 -164 V-118 M0 -168 V-118 M12 -164 V-118" stroke-opacity=".28"/>
        </g>
        <path d="M-18 -154 V-88" stroke="#fff" stroke-opacity=".14" stroke-width="4" stroke-linecap="round"/>
        <!-- 게인 노브 & LIVE 레드 LED -->
        <circle cx="0" cy="-98" r="7" fill="#1b222b" stroke="url(#brass)" stroke-width="1.6"/>
        <circle cx="0" cy="-84" r="3" fill="#e65848"/>`, 54);
    },

    drive(bay, item) {
      const a = esc(item.accent || '#5d8a9c');
      return wrap(bay, 212, 130, `
        <!-- 하단 고무발 & 매트 슬레이트 외장 HDD -->
        <rect x="-74" y="-4" width="18" height="4" rx="2" fill="#141a21"/>
        <rect x="56" y="-4" width="18" height="4" rx="2" fill="#141a21"/>
        <rect x="-88" y="-44" width="176" height="40" rx="8" fill="#2c3745" stroke="#fff4df" stroke-opacity=".16" stroke-width="1.2"/>
        <rect x="-82" y="-36" width="164" height="24" rx="4" fill="#1d2530"/>
        <!-- 방열 통풍 슬롯 & USB-C 포트 & LED -->
        <g stroke="#465669" stroke-width="2.4" stroke-linecap="round">
          <path d="M-68 -24 H-22 M-68 -18 H-36"/>
        </g>
        <rect x="26" y="-27" width="18" height="6" rx="3" fill="#0d1218" stroke="#6c7d91" stroke-width="1"/>
        <circle cx="64" cy="-24" r="4" fill="${a}"/>
        <circle cx="64" cy="-24" r="7.5" fill="${a}" opacity=".22"/>
        <!-- 상단 브러시드 알루미늄 포터블 SSD (2단 적층) -->
        <rect x="-74" y="-82" width="148" height="34" rx="7" fill="#dbd3c5"/>
        <rect x="-74" y="-82" width="148" height="10" rx="5" fill="#ede6d9"/>
        <rect x="-62" y="-66" width="52" height="5" rx="2.5" fill="#82786a" opacity=".5"/>
        <rect x="18" y="-68" width="14" height="5" rx="2.5" fill="#3a4552"/>
        <circle cx="52" cy="-65" r="3.6" fill="#6fb892"/>`, 86);
    },

    camcorder(bay, item) {
      const a = esc(item.accent || '#cf6a52');
      return wrap(bay, 214, 154, `
        <!-- 상단 탑 핸들 & 마이크 -->
        <path d="M-46 -102 V-126 Q-46 -134 -34 -134 H36 Q46 -134 46 -126 V-102" fill="none" stroke="#4c5968" stroke-width="10"/>
        <rect x="26" y="-142" width="28" height="12" rx="6" fill="#2c3643"/>
        <!-- 실버/슬레이트 투톤 캠코더 바디 (어두운 책장에서도 또렷) -->
        <rect x="-76" y="-102" width="132" height="96" rx="12" fill="#414e5c"/>
        <rect x="-75" y="-101" width="130" height="94" rx="11.5" fill="none" stroke="#fff4df" stroke-opacity=".22" stroke-width="1.3"/>
        <rect x="-76" y="-102" width="132" height="24" rx="10" fill="#c7bfb0"/>
        <!-- 렌즈 후드 & 뷰파인더 -->
        <path d="M56 -90 L92 -100 V-16 L56 -26 Z" fill="#2b3542" stroke="#fff4df" stroke-opacity=".18" stroke-width="1.2"/>
        <ellipse cx="90" cy="-58" rx="4" ry="36" fill="#162230"/>
        <rect x="-90" y="-82" width="16" height="36" rx="4" fill="#2b3542"/>
        <!-- 테이프 데크 원형 창 & REC 램프 -->
        <circle cx="-18" cy="-48" r="26" fill="#25303d" stroke="#c7bfb0" stroke-width="2.5"/>
        <circle cx="-18" cy="-48" r="11" fill="${a}"/>
        <circle cx="-18" cy="-48" r="4" fill="#faf2e2"/>
        <circle cx="34" cy="-89" r="5" fill="#e65545"/>
        <rect x="-54" y="-6" width="96" height="6" rx="3" fill="#1e2630"/>`, 84);
    },

    /* ── 3. 식물 · 자연 (12종) ─────────────────────────────────────────── */
    monstera(bay, item) {
      const a = esc(item.accent || '#487658');
      return wrap(bay, 214, 194, `
        <!-- 곡선 줄기 5줄기 -->
        <path d="M-4 -70 C-18 -100 -42 -118 -58 -124 M6 -70 C20 -102 44 -120 60 -126 M-2 -70 C-4 -110 2 -140 6 -160 M-10 -70 C-30 -86 -52 -88 -66 -86 M10 -70 C28 -88 50 -90 64 -86" fill="none" stroke="#2f523a" stroke-width="3.2" stroke-linecap="round"/>
        <!-- 뒤쪽 어두운 잎 2장 -->
        <g transform="translate(-52 -94) rotate(-32)">
          <path d="M0 -20 C14 -20 24 -8 22 6 C20 18 10 22 0 24 C-10 22 -20 18 -22 6 C-24 -8 -14 -20 0 -20 Z" fill="#375e44"/>
        </g>
        <g transform="translate(54 -94) rotate(32)">
          <path d="M0 -20 C14 -20 24 -8 22 6 C20 18 10 22 0 24 C-10 22 -20 18 -22 6 C-24 -8 -14 -20 0 -20 Z" fill="#375e44"/>
        </g>
        <!-- 좌측 하트형 갈라진 몬스테라 잎 -->
        <g transform="translate(-52 -128) rotate(-28)">
          <path d="M0 -34 C14 -34 26 -24 28 -10 L13 -7 L29 -2 C29 6 26 12 22 16 L10 10 L18 22 C12 27 6 29 0 30 C-6 29 -12 27 -18 22 L-10 10 L-22 16 C-26 12 -29 6 -29 -2 L-13 -7 L-28 -10 C-26 -24 -14 -34 0 -34 Z" fill="${a}"/>
          <path d="M0 -28 V26" stroke="#75ab87" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>
        </g>
        <!-- 우측 하트형 갈라진 몬스테라 잎 -->
        <g transform="translate(52 -130) rotate(28)">
          <path d="M0 -34 C14 -34 26 -24 28 -10 L13 -7 L29 -2 C29 6 26 12 22 16 L10 10 L18 22 C12 27 6 29 0 30 C-6 29 -12 27 -18 22 L-10 10 L-22 16 C-26 12 -29 6 -29 -2 L-13 -7 L-28 -10 C-26 -24 -14 -34 0 -34 Z" fill="${a}"/>
          <path d="M0 -28 V26" stroke="#75ab87" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>
        </g>
        <!-- 중앙 큰 밝은 몬스테라 잎 -->
        <g transform="translate(2 -152) rotate(3)">
          <path d="M0 -36 C16 -36 28 -24 30 -10 L14 -7 L31 -1 C31 7 28 14 23 18 L11 11 L19 24 C13 29 6 31 0 32 C-6 31 -13 29 -19 24 L-11 11 L-23 18 C-28 14 -31 7 -31 -1 L-14 -7 L-30 -10 C-28 -24 -16 -36 0 -36 Z" fill="#5d9470"/>
          <path d="M0 -30 V28" stroke="#8ec4a0" stroke-opacity=".6" stroke-width="2.2" stroke-linecap="round"/>
        </g>
        <!-- 도자기 받침접시 & 세로 주름 크림 화분 -->
        <ellipse cx="0" cy="-3" rx="38" ry="6" fill="#d4c7b0"/>
        <ellipse cx="0" cy="-70" rx="36" ry="6" fill="#4a3322"/>
        <path d="M-38 -68 H38 L30 -4 H-30 Z" fill="url(#mugGrad)"/>
        <path d="M-24 -64 L-20 -6 M-8 -64 L-7 -6 M8 -64 L7 -6 M24 -64 L20 -6" stroke="#cbbba2" stroke-opacity=".38" stroke-width="2"/>
        <rect x="-42" y="-76" width="84" height="10" rx="4.5" fill="#e5dccb"/>`, 68);
    },

    succulent(bay, item) {
      const a = esc(item.accent || '#6d9b7e');
      return wrap(bay, 188, 152, `
        <!-- 로제트형 다육이 (바깥 잎 -> 중간 잎 -> 중앙 꽃봉오리 3단 레이어) -->
        <g transform="translate(0 -58)">
          <!-- 외곽 넓은 잎 -->
          <path d="M-14 0 C-38 -2 -58 -14 -62 -28 C-44 -34 -22 -24 -10 -12 Z" fill="#4f7a60"/>
          <path d="M14 0 C38 -2 58 -14 62 -28 C44 -34 22 -24 10 -12 Z" fill="#4f7a60"/>
          <path d="M-10 -6 C-34 -18 -46 -40 -42 -54 C-24 -50 -10 -34 -4 -14 Z" fill="${a}"/>
          <path d="M10 -6 C34 -18 46 -40 42 -54 C24 -50 10 -34 4 -14 Z" fill="${a}"/>
          <!-- 앞쪽 겹잎 -->
          <path d="M-6 -4 C-24 -16 -30 -38 -20 -58 C-8 -48 0 -30 0 -10 Z" fill="#7dad8e"/>
          <path d="M6 -4 C24 -16 30 -38 20 -58 C8 -48 0 -30 0 -10 Z" fill="#7dad8e"/>
          <!-- 중앙 통통한 새순 & 붉은 잎끝 포인트 -->
          <path d="M0 -64 C11 -52 12 -28 0 -10 C-12 -28 -11 -52 0 -64 Z" fill="#93c2a4"/>
          <circle cx="0" cy="-62" r="2.6" fill="#d97b6c" opacity=".8"/>
          <circle cx="-41" cy="-53" r="2.2" fill="#d97b6c" opacity=".7"/>
          <circle cx="41" cy="-53" r="2.2" fill="#d97b6c" opacity=".7"/>
        </g>
        <!-- 테라코타 보울 화분 -->
        <path d="M-58 -58 H58 Q54 0 28 0 H-28 Q-54 0 -58 -58 Z" fill="#c47553"/>
        <rect x="-60" y="-62" width="120" height="8" rx="4" fill="#d48562"/>
        <path d="M-54 -40 Q0 -34 54 -40" fill="none" stroke="#fff4e0" stroke-opacity=".3" stroke-width="2.5"/>`, 70);
    },

    vinepot(bay, item) {
      const a = esc(item.accent || '#5d8a69');
      const leaf = (x, y, s, rot, fill, vein = '#d7e8d2') => `
        <g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
          <path d="M0 13 C-18 8 -23 -3 -18 -12 C-12 -20 -3 -19 0 -16 C3 -19 12 -20 18 -12 C23 -3 18 8 0 13 Z" fill="${fill}"/>
          <path d="M0 11 C-2 2 -2 -7 0 -14 M0 -2 L-9 -8 M0 3 L9 -4 M0 -8 L6 -12" fill="none" stroke="${vein}" stroke-opacity=".48" stroke-width="1.4" stroke-linecap="round"/>
        </g>`;
      return wrap(bay, 198, 198, `
        <!-- 원목 플랜트 스탠드: 받침대와 다리, 십자 보강재 -->
        <rect x="-46" y="-68" width="92" height="10" rx="4" fill="#5a3d29"/>
        <rect x="-43" y="-72" width="86" height="8" rx="3" fill="#8b6445"/>
        <rect x="-38" y="-62" width="8" height="62" rx="3" fill="#6b4b35"/>
        <rect x="30" y="-62" width="8" height="62" rx="3" fill="#6b4b35"/>
        <path d="M-34 -37 H34" stroke="#5b3f2c" stroke-width="7" stroke-linecap="round"/>
        <path d="M-38 -57 V-5 M34 -57 V-5" stroke="#b28b62" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/>
        <!-- 세라믹 화분: 밑단이 좁고 입구가 넓은 크림색 아티장 화분 -->
        <path d="M-30 -61 H30 L38 -136 H-38 Z" fill="#eee5d6"/>
        <path d="M10 -61 H30 L38 -136 H20 Z" fill="#b8aa96" opacity=".34"/>
        <path d="M-27 -68 L-22 -128" stroke="#fffaf0" stroke-opacity=".64" stroke-width="3.2" stroke-linecap="round"/>
        <rect x="-42" y="-143" width="84" height="12" rx="5" fill="#f7f0e4"/>
        <path d="M-38 -139 H38" stroke="#cdbfa9" stroke-opacity=".65" stroke-width="1.4" stroke-linecap="round"/>
        <ellipse cx="0" cy="-136" rx="35" ry="4.5" fill="#433326"/>
        <path d="M-35 -61 H35 L33 -55 H-33 Z" fill="#d3c7b5"/>
        <!-- 위로 자라는 풍성한 잎 왕관 (뒤쪽 어두운 잎 → 앞쪽 밝은 잎) -->
        <g fill="none" stroke="#42654d" stroke-width="2.6" stroke-linecap="round">
          <path d="M-10 -138 C-17 -154 -28 -164 -36 -172 M15 -138 C26 -154 34 -166 38 -176 M0 -138 C-2 -154 2 -168 4 -180 M-24 -137 C-38 -146 -48 -154 -54 -162 M26 -137 C40 -148 48 -156 52 -166"/>
        </g>
        ${leaf(-43, -165, .9, -32, '#3f654d')}
        ${leaf(43, -169, .92, 31, '#3f654d')}
        ${leaf(-22, -168, .98, -15, '#507960')}
        ${leaf(23, -174, 1.05, 14, '#4c755b')}
        ${leaf(1, -181, 1.14, -3, a)}
        ${leaf(-52, -158, .75, -49, '#6a9475')}
        ${leaf(53, -162, .76, 45, '#679271')}
        ${leaf(-30, -144, .74, -30, '#6e9879')}
        ${leaf(32, -147, .78, 28, '#709a7c')}
        ${leaf(5, -153, .73, 6, '#6b9678')}
        <!-- 화분 밖으로 자연스럽게 흘러내리는 두 줄기 (좌측 길게, 우측 짧게) -->
        <path d="M-35 -133 C-55 -122 -69 -102 -70 -80 C-70 -64 -64 -52 -56 -44" fill="none" stroke="#42654d" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M35 -133 C51 -123 62 -110 65 -94 C66 -84 62 -76 58 -70" fill="none" stroke="#42654d" stroke-width="2.4" stroke-linecap="round"/>
        ${leaf(-59, -114, .66, -54, '#5c8769')}
        ${leaf(-71, -95, .63, -68, '#6f9b7c')}
        ${leaf(-67, -75, .59, -41, '#5a8467')}
        ${leaf(-57, -58, .55, -26, '#78a486')}
        ${leaf(57, -108, .60, 53, '#699476')}
        ${leaf(67, -89, .56, 74, '#5e896c')}
        <path d="M-56 -44 Q-52 -38 -48 -40 M58 -70 Q62 -64 66 -68" fill="none" stroke="#42654d" stroke-width="1.7" stroke-linecap="round"/>
        <ellipse cx="0" cy="-1" rx="43" ry="5.5" fill="#070403" opacity=".3" filter="url(#softBlur)"/>`, 72);
    },

    bonsai(bay, item) {
      const a = esc(item.accent || '#4f7a5a');
      return wrap(bay, 218, 178, `
        <!-- 구부러진 고목 줄기 & 뿌리 -->
        <path d="M-24 -36 C-12 -46 -18 -72 -40 -86 C-56 -96 -42 -118 -14 -124 C12 -130 34 -116 44 -100" fill="none" stroke="#5c3e29" stroke-width="15" stroke-linecap="round"/>
        <path d="M-24 -36 C-12 -46 -18 -72 -40 -86 C-56 -96 -42 -118 -14 -124" fill="none" stroke="#7c563b" stroke-width="4" stroke-linecap="round" opacity=".45"/>
        <path d="M-32 -96 L-62 -108 M8 -122 L6 -138" stroke="#5c3e29" stroke-width="8" stroke-linecap="round"/>
        <!-- 구름형 다층 잎 군락 (하단 그림자 + 상단 밝은 잎) -->
        <g>
          <ellipse cx="-56" cy="-110" rx="34" ry="15" fill="#385b42"/>
          <ellipse cx="-62" cy="-116" rx="22" ry="13" fill="${a}"/><ellipse cx="-44" cy="-117" rx="20" ry="12" fill="#5e8d6a"/>
        </g>
        <g>
          <ellipse cx="4" cy="-134" rx="48" ry="18" fill="#3a5e44"/>
          <ellipse cx="-16" cy="-142" rx="26" ry="15" fill="${a}"/><ellipse cx="22" cy="-141" rx="26" ry="15" fill="${a}"/><ellipse cx="4" cy="-148" rx="28" ry="15" fill="#63946f"/>
        </g>
        <g>
          <ellipse cx="52" cy="-98" rx="32" ry="14" fill="#385b42"/>
          <ellipse cx="44" cy="-104" rx="20" ry="12" fill="${a}"/><ellipse cx="62" cy="-103" rx="18" ry="11" fill="#5e8d6a"/>
        </g>
        <!-- 이끼 언덕 & 도자기 분재 화분 -->
        <path d="M-64 -36 Q-20 -46 24 -40 Q52 -38 64 -36 Z" fill="#5b8252"/>
        <path d="M-76 -36 H76 L64 -6 H-64 Z" fill="#2d3e4a"/>
        <rect x="-78" y="-40" width="156" height="6" rx="2.5" fill="#3c505e"/>
        <rect x="-58" y="-6" width="18" height="6" rx="2" fill="#1b262e"/>
        <rect x="40" y="-6" width="18" height="6" rx="2" fill="#1b262e"/>`, 80);
    },

    driedflower(bay, item) {
      const a = esc(item.accent || '#d9986c');
      return wrap(bay, 184, 194, `
        <!-- 곡선 마른 줄기 다발 -->
        <path d="M-6 -84 C-18 -116 -36 -140 -48 -154 M-3 -84 C-8 -122 -14 -152 -16 -174 M0 -84 C2 -124 8 -152 14 -178 M4 -84 C18 -116 34 -140 46 -156 M6 -84 C24 -108 42 -122 56 -130" fill="none" stroke="#82684c" stroke-width="2.2" stroke-linecap="round"/>
        <!-- 깃털형 팜파스 그라스 이삭 2줄기 -->
        <g fill="#efe1c6">
          <path d="M-48 -154 C-56 -140 -48 -124 -32 -126 C-38 -138 -40 -148 -48 -154 Z"/>
          <path d="M-42 -146 C-48 -132 -38 -116 -24 -120 C-30 -132 -34 -140 -42 -146 Z" fill="#e5d2b2"/>
          <path d="M14 -178 C6 -160 12 -142 26 -144 C22 -158 20 -168 14 -178 Z"/>
          <path d="M18 -166 C12 -150 18 -134 32 -136 C28 -148 24 -158 18 -166 Z" fill="#e5d2b2"/>
        </g>
        <!-- 황금 밀 이삭 & 라그라스 -->
        <g fill="#deb46a">
          <ellipse cx="-18" cy="-168" rx="4.5" ry="9" transform="rotate(-14 -18 -168)"/>
          <ellipse cx="-12" cy="-156" rx="4.5" ry="9" transform="rotate(14 -12 -156)"/>
          <ellipse cx="-18" cy="-148" rx="4.5" ry="9" transform="rotate(-18 -18 -148)"/>
          <ellipse cx="44" cy="-152" rx="4.5" ry="9" transform="rotate(24 44 -152)"/>
          <ellipse cx="38" cy="-140" rx="4.5" ry="9" transform="rotate(42 38 -140)"/>
        </g>
        <!-- 드라이 장미 & 안개꽃 작은 꽃봉오리 -->
        <g fill="${a}">
          <circle cx="-26" cy="-126" r="8.5"/><circle cx="-14" cy="-134" r="7.5"/>
          <circle cx="8" cy="-136" r="9"/><circle cx="24" cy="-126" r="7.5"/>
        </g>
        <g fill="#faf2e2" opacity=".9">
          <circle cx="-4" cy="-152" r="3.4"/><circle cx="-34" cy="-114" r="3"/><circle cx="34" cy="-122" r="3.2"/>
          <circle cx="54" cy="-130" r="3.6"/><circle cx="46" cy="-118" r="2.8"/><circle cx="-2" cy="-124" r="2.8"/>
        </g>
        <!-- 마른 세이지 잎 -->
        <path d="M-12 -98 C-26 -108 -36 -102 -38 -94 C-26 -90 -18 -92 -12 -98 Z" fill="#7c8c72"/>
        <path d="M12 -100 C26 -110 38 -104 40 -96 C28 -92 18 -94 12 -100 Z" fill="#6f7f66"/>
        <!-- 아포테카리 테라코타 화병 + 입체 광택 + 마끈 리본 -->
        <path d="M-28 0 C-40 -26 -34 -60 -13 -78 V-94 H13 V-78 C34 -60 40 -26 28 0 Z" fill="#a86a48"/>
        <path d="M10 -94 H13 V-78 C34 -60 40 -26 28 0 H14 C24 -24 22 -56 10 -78 Z" fill="#2b1408" opacity=".18"/>
        <path d="M-20 -66 C-26 -48 -28 -28 -23 -12" fill="none" stroke="#fff6e0" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="0" cy="-94" rx="15" ry="3.5" fill="#c2805b"/>
        <path d="M-14 -80 H14 M-14 -76 H14 M-6 -76 L-16 -62 M6 -76 L16 -64" fill="none" stroke="#e8d6b8" stroke-width="2.2" stroke-linecap="round"/>`, 58);
    },

    terrarium(bay, item) {
      const a = esc(item.accent || '#5d8f6e');
      return wrap(bay, 180, 182, `
        <!-- 황동 받침대 -->
        <rect x="-38" y="-10" width="76" height="10" rx="4" fill="url(#brass)"/>
        <!-- 유리 구체 -->
        <circle cx="0" cy="-86" r="76" fill="#d9eef5" fill-opacity=".18" stroke="#fff7e8" stroke-opacity=".46" stroke-width="2.4"/>
        <!-- 자갈층 + 흙층 + 이끼 언덕 -->
        <path d="M-56 -34 Q0 -26 56 -34 A76 76 0 0 1 -56 -34 Z" fill="#8f8375"/>
        <path d="M-68 -48 Q0 -38 68 -48 A76 76 0 0 1 -56 -34 Q0 -26 56 -34 A76 76 0 0 1 -68 -48 Z" fill="#593f2c"/>
        <path d="M-64 -50 Q-24 -64 10 -54 Q42 -60 64 -50 Q0 -40 -64 -50 Z" fill="#6a996e"/>
        <!-- 내부 미니 고사리 & 다육이 & 조약돌 -->
        <path d="M-24 -54 C-30 -82 -44 -100 -48 -110 M-24 -54 C-18 -82 -10 -98 -6 -108" fill="none" stroke="#3c664a" stroke-width="2.4" stroke-linecap="round"/>
        <g fill="${a}">
          <ellipse cx="-38" cy="-94" rx="10" ry="5" transform="rotate(-32 -38 -94)"/><ellipse cx="-32" cy="-78" rx="9" ry="4.5" transform="rotate(-24 -32 -78)"/>
          <ellipse cx="-14" cy="-92" rx="10" ry="5" transform="rotate(24 -14 -92)"/><ellipse cx="-18" cy="-76" rx="9" ry="4.5" transform="rotate(18 -18 -76)"/>
        </g>
        <!-- 작은 로제트 다육이 + 흰 조약돌 2개 -->
        <g transform="translate(18 -58)">
          <ellipse cx="-10" cy="-4" rx="11" ry="6" transform="rotate(-24 -10 -4)" fill="#78ab87"/>
          <ellipse cx="10" cy="-4" rx="11" ry="6" transform="rotate(24 10 -4)" fill="#78ab87"/>
          <ellipse cx="0" cy="-10" rx="8" ry="12" fill="#92c4a0"/>
        </g>
        <ellipse cx="42" cy="-56" rx="9" ry="6" fill="#dfd5c3"/>
        <ellipse cx="-44" cy="-56" rx="7" ry="4.5" fill="#c9bfb0"/>
        <!-- 상단 코르크/황동 링 & 유리 광택 -->
        <rect x="-24" y="-166" width="48" height="9" rx="4" fill="#a87c52"/>
        <path d="M-48 -126 A62 62 0 0 1 -8 -150" fill="none" stroke="#fff" stroke-opacity=".44" stroke-width="3.2" stroke-linecap="round"/>`, 64);
    },

    tulip(bay, item) {
      const a = esc(item.accent || '#d96c62');
      return wrap(bay, 184, 192, `
        <!-- 물속까지 이어진 우아한 튤립 3줄기 & 곡선 잎사귀 -->
        <path d="M-8 -16 C-12 -64 -26 -108 -30 -132 M0 -16 C-2 -68 2 -112 2 -144 M8 -16 C12 -64 26 -104 30 -126" fill="none" stroke="#457050" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M-10 -80 C-38 -96 -48 -118 -40 -140 C-30 -120 -20 -104 -8 -88 Z" fill="#578863"/>
        <path d="M10 -78 C36 -94 48 -116 40 -136 C30 -118 20 -102 8 -86 Z" fill="#497553"/>
        <!-- 좌측 코랄 튤립 -->
        <g transform="translate(-30 -132) rotate(-14)">
          <ellipse cx="0" cy="-13" rx="9" ry="16" fill="${a}"/>
          <path d="M-2 2 C-16 -2 -18 -22 -7 -27 C-9 -14 -5 -5 -2 2 Z" fill="${a}"/>
          <path d="M2 2 C16 -2 18 -22 7 -27 C9 -14 5 -5 2 2 Z" fill="${a}"/>
          <ellipse cx="-2" cy="-14" rx="5" ry="11" fill="#fff4e0" opacity=".2"/>
        </g>
        <!-- 중앙 살구 튤립 (가장 높음) -->
        <g transform="translate(2 -144) rotate(2)">
          <ellipse cx="0" cy="-14" rx="9.5" ry="17" fill="#eb9f6e"/>
          <path d="M-2 2 C-17 -2 -19 -24 -7.5 -29 C-9.5 -15 -5.5 -5 -2 2 Z" fill="#eb9f6e"/>
          <path d="M2 2 C17 -2 19 -24 7.5 -29 C9.5 -15 5.5 -5 2 2 Z" fill="#eb9f6e"/>
          <ellipse cx="-2" cy="-15" rx="5.5" ry="12" fill="#fff8e8" opacity=".24"/>
        </g>
        <!-- 우측 버터크림 튤립 -->
        <g transform="translate(30 -126) rotate(14)">
          <ellipse cx="0" cy="-12" rx="8.5" ry="15" fill="#f0ca75"/>
          <path d="M-2 2 C-15 -2 -17 -20 -6.5 -25 C-8.5 -13 -5 -4 -2 2 Z" fill="#f0ca75"/>
          <path d="M2 2 C15 -2 17 -20 6.5 -25 C8.5 -13 5 -4 2 2 Z" fill="#f0ca75"/>
          <ellipse cx="-2" cy="-13" rx="4.8" ry="10" fill="#fffdf5" opacity=".28"/>
        </g>
        <!-- 곡선형 투명 유리 화병 + 수면 + 유리 반사광 -->
        <path d="M-24 -86 H24 C34 -68 38 -36 30 -8 Q28 0 18 0 H-18 Q-28 0 -30 -8 C-38 -36 -34 -68 -24 -86 Z" fill="#d9eef5" fill-opacity=".24" stroke="#fff7e8" stroke-opacity=".5" stroke-width="2"/>
        <path d="M-31 -46 Q0 -40 31 -46 C33 -30 31 -16 28 -8 Q26 -3 18 -3 H-18 Q-26 -3 -28 -8 C-31 -16 -33 -30 -31 -46 Z" fill="#9ac9d8" opacity=".34"/>
        <ellipse cx="0" cy="-86" rx="24" ry="4.5" fill="none" stroke="#fff9eb" stroke-opacity=".55" stroke-width="1.8"/>
        <path d="M-22 -74 C-28 -52 -28 -28 -22 -12" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="3.2" stroke-linecap="round"/>`, 58);
    },

    sunflower(bay, item) {
      const a = esc(item.accent || '#ebb446');
      return wrap(bay, 194, 194, `
        <!-- 두 송이 해바라기 줄기 & 넓은 하트 잎 -->
        <path d="M-4 -72 C-10 -96 -22 -112 -28 -122 M4 -72 C8 -102 12 -124 14 -144" fill="none" stroke="#426b49" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M-4 -92 C-28 -102 -46 -90 -40 -76 C-26 -72 -12 -80 -4 -92 Z" fill="#56875d"/>
        <path d="M8 -100 C32 -110 48 -98 44 -86 C30 -80 16 -88 8 -100 Z" fill="#497550"/>
        <!-- 왼쪽 작은 서브 해바라기 -->
        <g transform="translate(-32 -126) rotate(-14) scale(.66)">
          <g fill="#d9962c">
            <ellipse cx="0" cy="-24" rx="6.5" ry="13" transform="rotate(20)"/><ellipse cx="0" cy="-24" rx="6.5" ry="13" transform="rotate(60)"/>
            <ellipse cx="0" cy="-24" rx="6.5" ry="13" transform="rotate(100)"/><ellipse cx="0" cy="-24" rx="6.5" ry="13" transform="rotate(140)"/>
            <ellipse cx="0" cy="-24" rx="6.5" ry="13" transform="rotate(180)"/><ellipse cx="0" cy="-24" rx="6.5" ry="13" transform="rotate(220)"/>
            <ellipse cx="0" cy="-24" rx="6.5" ry="13" transform="rotate(260)"/><ellipse cx="0" cy="-24" rx="6.5" ry="13" transform="rotate(300)"/>
            <ellipse cx="0" cy="-24" rx="6.5" ry="13" transform="rotate(340)"/>
          </g>
          <g fill="${a}">
            <ellipse cx="0" cy="-23" rx="6.5" ry="12"/><ellipse cx="0" cy="-23" rx="6.5" ry="12" transform="rotate(40)"/>
            <ellipse cx="0" cy="-23" rx="6.5" ry="12" transform="rotate(80)"/><ellipse cx="0" cy="-23" rx="6.5" ry="12" transform="rotate(120)"/>
            <ellipse cx="0" cy="-23" rx="6.5" ry="12" transform="rotate(160)"/><ellipse cx="0" cy="-23" rx="6.5" ry="12" transform="rotate(200)"/>
            <ellipse cx="0" cy="-23" rx="6.5" ry="12" transform="rotate(240)"/><ellipse cx="0" cy="-23" rx="6.5" ry="12" transform="rotate(280)"/>
            <ellipse cx="0" cy="-23" rx="6.5" ry="12" transform="rotate(320)"/>
          </g>
          <circle r="14" fill="#4f3322"/><circle r="9" fill="#3a2417"/>
        </g>
        <!-- 메인 큰 해바라기 -->
        <g transform="translate(14 -146)">
          <g fill="#d99429">
            <ellipse cx="0" cy="-26" rx="6.5" ry="14" transform="rotate(15)"/><ellipse cx="0" cy="-26" rx="6.5" ry="14" transform="rotate(45)"/>
            <ellipse cx="0" cy="-26" rx="6.5" ry="14" transform="rotate(75)"/><ellipse cx="0" cy="-26" rx="6.5" ry="14" transform="rotate(105)"/>
            <ellipse cx="0" cy="-26" rx="6.5" ry="14" transform="rotate(135)"/><ellipse cx="0" cy="-26" rx="6.5" ry="14" transform="rotate(165)"/>
            <ellipse cx="0" cy="-26" rx="6.5" ry="14" transform="rotate(195)"/><ellipse cx="0" cy="-26" rx="6.5" ry="14" transform="rotate(225)"/>
            <ellipse cx="0" cy="-26" rx="6.5" ry="14" transform="rotate(255)"/><ellipse cx="0" cy="-26" rx="6.5" ry="14" transform="rotate(285)"/>
            <ellipse cx="0" cy="-26" rx="6.5" ry="14" transform="rotate(315)"/><ellipse cx="0" cy="-26" rx="6.5" ry="14" transform="rotate(345)"/>
          </g>
          <g fill="${a}">
            <ellipse cx="0" cy="-25" rx="6.5" ry="13"/><ellipse cx="0" cy="-25" rx="6.5" ry="13" transform="rotate(30)"/>
            <ellipse cx="0" cy="-25" rx="6.5" ry="13" transform="rotate(60)"/><ellipse cx="0" cy="-25" rx="6.5" ry="13" transform="rotate(90)"/>
            <ellipse cx="0" cy="-25" rx="6.5" ry="13" transform="rotate(120)"/><ellipse cx="0" cy="-25" rx="6.5" ry="13" transform="rotate(150)"/>
            <ellipse cx="0" cy="-25" rx="6.5" ry="13" transform="rotate(180)"/><ellipse cx="0" cy="-25" rx="6.5" ry="13" transform="rotate(210)"/>
            <ellipse cx="0" cy="-25" rx="6.5" ry="13" transform="rotate(240)"/><ellipse cx="0" cy="-25" rx="6.5" ry="13" transform="rotate(270)"/>
            <ellipse cx="0" cy="-25" rx="6.5" ry="13" transform="rotate(300)"/><ellipse cx="0" cy="-25" rx="6.5" ry="13" transform="rotate(330)"/>
          </g>
          <circle r="15" fill="#4f3322"/>
          <circle r="11" fill="none" stroke="#855a3c" stroke-width="2.2" stroke-dasharray="2.5 2.5"/>
          <circle r="5" fill="#3a2417"/>
        </g>
        <!-- 손잡이 달린 스트라이프 도자기 피처 화병 -->
        <path d="M24 -64 Q44 -64 42 -42 T26 -24" fill="none" stroke="#e5dccb" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M-24 -74 H24 C32 -52 34 -22 24 0 H-24 C-34 -22 -32 -52 -24 -74 Z" fill="url(#mugGrad)"/>
        <path d="M-30 -44 H30 M-30 -28 H30" stroke="#537863" stroke-opacity=".55" stroke-width="4.5"/>
        <ellipse cx="0" cy="-74" rx="24" ry="4.5" fill="#e5dccb"/>`, 62);
    },

    mushroom(bay, item) {
      const a = esc(item.accent || '#c95c48');
      return wrap(bay, 198, 170, `
        <!-- 숲속 이끼 언덕 & 작은 고사리 잎 & 조약돌 -->
        <path d="M-80 0 C-74 -22 -36 -28 0 -24 C36 -28 74 -22 80 0 Z" fill="#4b6e49"/>
        <path d="M-60 0 C-50 -14 -18 -18 14 -15 C42 -15 62 -9 68 0 Z" fill="#61875c" opacity=".75"/>
        <ellipse cx="-54" cy="-6" rx="10" ry="5" fill="#9c9385"/>
        <ellipse cx="58" cy="-5" rx="8" ry="4" fill="#b3aa9c"/>
        <!-- 큰 광대버섯 (곡선 기둥 + 갓 아래 주름 + 입체 음영) -->
        <g transform="translate(-26 -10)">
          <path d="M-12 0 C-15 -26 -14 -52 -8 -74 H8 C11 -52 14 -26 12 0 Z" fill="#f5ebda"/>
          <path d="M2 -74 H8 C11 -52 14 -26 12 0 H4 C5 -26 4 -52 2 -74 Z" fill="#d9cab0" opacity=".6"/>
          <ellipse cx="0" cy="-66" rx="46" ry="11" fill="#e2d4bc"/>
          <path d="M-34 -66 L-12 -64 M-22 -69 L-8 -65 M22 -69 L8 -65 M34 -66 L12 -64" stroke="#b8a58b" stroke-width="1.4" opacity=".6"/>
          <path d="M-48 -66 C-48 -124 48 -124 48 -66 C28 -58 -28 -58 -48 -66 Z" fill="${a}"/>
          <path d="M0 -116 C28 -116 48 -94 48 -66 C34 -62 18 -60 0 -60 Z" fill="#5e1c14" opacity=".16"/>
          <circle cx="-18" cy="-90" r="7.5" fill="#faf2e2"/><circle cx="14" cy="-82" r="6.5" fill="#faf2e2"/><circle cx="2" cy="-104" r="5.5" fill="#faf2e2"/>
          <circle cx="-30" cy="-74" r="4.2" fill="#faf2e2" opacity=".9"/><circle cx="28" cy="-72" r="3.8" fill="#faf2e2" opacity=".82"/>
        </g>
        <!-- 중간 허니 버섯 -->
        <g transform="translate(32 -8) scale(.70)">
          <path d="M-12 0 C-14 -26 -12 -52 -8 -70 H8 C12 -52 14 -26 12 0 Z" fill="#f5ebda"/>
          <ellipse cx="0" cy="-64" rx="44" ry="10" fill="#dfd0b8"/>
          <path d="M-46 -64 C-46 -118 46 -118 46 -64 C28 -58 -28 -58 -46 -64 Z" fill="#de9552"/>
          <circle cx="-14" cy="-88" r="7" fill="#faf2e2"/><circle cx="16" cy="-82" r="6" fill="#faf2e2"/><circle cx="0" cy="-102" r="4.5" fill="#faf2e2"/>
        </g>
        <!-- 앞쪽 아기 버섯 -->
        <g transform="translate(8 -4) scale(.40)">
          <path d="M-11 0 L-8 -56 H8 L11 0 Z" fill="#f5ebda"/>
          <path d="M-38 -52 C-38 -96 38 -96 38 -52 C20 -46 -20 -46 -38 -52 Z" fill="#e6a96a"/>
          <circle cx="-10" cy="-72" r="5" fill="#faf2e2"/><circle cx="12" cy="-68" r="4.5" fill="#faf2e2"/>
        </g>`, 80);
    },

    shelljar(bay, item) {
      const a = esc(item.accent || '#7bb2bd');
      return wrap(bay, 162, 178, `
        <!-- 유리병 본체 -->
        <rect x="-44" y="-132" width="88" height="132" rx="18" fill="#dff0f5" fill-opacity=".22" stroke="#fff7e8" stroke-opacity=".46" stroke-width="2.2"/>
        <!-- 코르크 마개 & 병목 -->
        <rect x="-24" y="-156" width="48" height="22" rx="5" fill="#a87c52"/>
        <rect x="-28" y="-138" width="56" height="8" rx="4" fill="#e8f5f9" fill-opacity=".45"/>
        <!-- 모래층 -->
        <path d="M-38 -36 Q-12 -44 14 -38 T38 -36 V-14 Q38 -4 26 -4 H-26 Q-38 -4 -38 -14 Z" fill="#e6d3b1"/>
        <!-- 반짝이는 바다유리 조각들 -->
        <path d="M-28 -36 L-18 -48 L-8 -38 Z" fill="${a}" opacity=".9"/>
        <path d="M10 -34 L24 -44 L30 -32 Z" fill="#9cd1c8" opacity=".88"/>
        <ellipse cx="-2" cy="-34" rx="9" ry="5" fill="#f5e3c6"/>
        <!-- 부채꼴 가리비 조개껍데기 -->
        <g transform="translate(-8 -58) rotate(-14)">
          <path d="M-16 0 C-18 -18 -10 -26 0 -26 C10 -26 18 -18 16 0 L8 6 H-8 Z" fill="#f6e3d4"/>
          <path d="M0 4 L-10 -20 M0 4 L0 -24 M0 4 L10 -20" stroke="#cf9f88" stroke-width="1.6" stroke-linecap="round"/>
        </g>
        <!-- 작은 불가사리 -->
        <path d="M18 -64 L21 -56 L29 -55 L23 -50 L25 -42 L18 -46 L11 -42 L13 -50 L7 -55 L15 -56 Z" fill="#eb9b78"/>
        <!-- 유리 광택 -->
        <path d="M-32 -118 V-32" stroke="#fff" stroke-opacity=".32" stroke-width="3.2" stroke-linecap="round"/>`, 56);
    },

    coral(bay, item) {
      const a = esc(item.accent || '#de7c68');
      return wrap(bay, 196, 188, `
        <!-- 뮤지엄 스타일 2단 월넛 + 대리석 좌대 + 황동 핀 -->
        <rect x="-56" y="-12" width="112" height="12" rx="3" fill="#4f3422"/>
        <path d="M-54 -10 H54" stroke="#8c6344" stroke-opacity=".55" stroke-width="1.4" stroke-linecap="round"/>
        <rect x="-46" y="-25" width="92" height="13" rx="2.5" fill="#f1e8d9"/>
        <rect x="16" y="-25" width="30" height="13" rx="2" fill="#cfc1ac" opacity=".4"/>
        <path d="M-40 -21 L-12 -14 M14 -22 L38 -15 M-24 -14 L-6 -20" stroke="#c3b49d" stroke-width="1.3" opacity=".68"/>
        <path d="M-44 -23.5 H44" stroke="#fffdf7" stroke-opacity=".75" stroke-width="1.2" stroke-linecap="round"/>
        <rect x="-3.5" y="-44" width="7" height="21" rx="1.5" fill="url(#brass)"/>
        <ellipse cx="0" cy="-24.5" rx="9" ry="2.6" fill="#bfa068"/>
        <!-- 뒤쪽 깊이감 있는 산호 가지 (어두운 톤으로 입체 중첩) -->
        <g fill="none" stroke="#9e4838" stroke-linecap="round" stroke-linejoin="round" opacity=".78">
          <path d="M0 -42 C-16 -64 -38 -78 -56 -102" stroke-width="10"/>
          <path d="M-28 -74 C-26 -92 -20 -106 -18 -116" stroke-width="7"/>
          <path d="M0 -42 C18 -64 40 -78 58 -104" stroke-width="9.5"/>
          <path d="M26 -72 C36 -74 46 -70 54 -62" stroke-width="6.5"/>
          <path d="M-4 -66 C-2 -90 6 -116 4 -138" stroke-width="7.5"/>
        </g>
        <!-- 앞쪽 유기적 테이퍼드 산호초 가지 -->
        <g fill="none" stroke="${a}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M0 -40 C-2 -56 -6 -68 -14 -82" stroke-width="13"/>
          <path d="M-12 -78 C-26 -92 -38 -106 -48 -124" stroke-width="9.5"/>
          <path d="M-28 -96 C-34 -112 -32 -128 -26 -142" stroke-width="6.8"/>
          <path d="M-10 -78 C-14 -102 -12 -130 -6 -152" stroke-width="8.5"/>
          <path d="M0 -42 C6 -66 10 -94 18 -126" stroke-width="11.5"/>
          <path d="M18 -126 C20 -140 24 -152 28 -160" stroke-width="7"/>
          <path d="M12 -96 C26 -108 40 -122 48 -138" stroke-width="8"/>
          <path d="M30 -112 C34 -124 38 -136 36 -146" stroke-width="5.6"/>
          <path d="M4 -68 C22 -74 40 -70 52 -58" stroke-width="7.8"/>
          <path d="M26 -70 C36 -80 46 -84 54 -82" stroke-width="5.5"/>
        </g>
        <!-- 좌상단 햇빛 하이라이트 & 산호 폴립 결 -->
        <g fill="none" stroke="#ffd8c7" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round">
          <path d="M-4 -48 C-8 -64 -16 -80 -28 -96"/>
          <path d="M-12 -92 C-14 -112 -12 -132 -8 -148"/>
          <path d="M4 -56 C8 -78 12 -102 18 -126"/>
          <path d="M18 -100 C28 -110 38 -120 45 -134"/>
        </g>
        <g fill="#fff6eb" opacity=".62">
          <circle cx="-48" cy="-124" r="3.4"/><circle cx="-26" cy="-142" r="2.8"/><circle cx="-6" cy="-152" r="3.4"/>
          <circle cx="28" cy="-160" r="3"/><circle cx="36" cy="-146" r="2.4"/><circle cx="48" cy="-138" r="3"/>
          <circle cx="54" cy="-82" r="2.2"/><circle cx="52" cy="-58" r="2.8"/>
        </g>`, 68);
    },

    fishbowl(bay, item) {
      const a = esc(item.accent || '#e88b4c');
      return wrap(bay, 188, 178, `
        <!-- 원목 링 받침대 (바닥 밀착) -->
        <path d="M-46 -14 H46 L52 0 H-52 Z" fill="#5e402c"/>
        <rect x="-48" y="-16" width="96" height="5" rx="2.5" fill="#7c573c"/>
        <circle cx="0" cy="-84" r="74" fill="#d9f0f8" fill-opacity=".22" stroke="#fff7e8" stroke-opacity=".46" stroke-width="2.4"/>
        <path d="M-69 -62 Q0 -54 69 -62 A74 74 0 0 1 -69 -62 Z" fill="#6aaec2" opacity=".48"/>
        <ellipse cx="-8" cy="-80" rx="18" ry="10" fill="${a}"/>
        <path d="M8 -80 L24 -92 V-68 Z" fill="${a}"/>
        <circle cx="-17" cy="-82" r="2.5" fill="#18222c"/>
        <circle cx="-30" cy="-98" r="3.5" fill="#fff" opacity=".6"/><circle cx="-24" cy="-110" r="2.5" fill="#fff" opacity=".5"/>
        <rect x="-34" y="-160" width="68" height="8" rx="4" fill="#eef6f9" opacity=".55"/>`, 64);
    },

    /* ── 4. 카페 · 다과 (14종) ─────────────────────────────────────────── */
    dripper(bay, item) {
      const a = esc(item.accent || '#b86246');
      return wrap(bay, 186, 188, `
        <!-- 유리 커피 서버 & 추출된 커피 -->
        <path d="M-38 -74 H38 L46 -10 Q46 0 34 0 H-34 Q-46 0 -46 -10 Z" fill="#dff0f5" fill-opacity=".24" stroke="#fff7e8" stroke-opacity=".46" stroke-width="2"/>
        <path d="M-38 -36 Q0 -32 38 -36 L42 -10 Q42 -3 32 -3 H-32 Q-42 -3 -42 -10 Z" fill="#4a281a" opacity=".92"/>
        <!-- 서버 눈금 & 손잡이 -->
        <path d="M-26 -54 H-16 M-28 -44 H-18 M-30 -34 H-20" stroke="#fff7e8" stroke-opacity=".42" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M40 -58 Q62 -58 58 -36 T38 -20" fill="none" stroke="#fff7e8" stroke-opacity=".48" stroke-width="5"/>
        <!-- 떨어지는 커피 방울 -->
        <path d="M0 -72 V-52" stroke="#5c3322" stroke-width="2.4" stroke-dasharray="3 4" stroke-linecap="round"/>
        <!-- 원목 드리퍼 링 -->
        <rect x="-44" y="-82" width="88" height="9" rx="4" fill="#6b4b35"/>
        <!-- V60 세라믹 드리퍼 & 리브(물결선) & 종이 필터 -->
        <path d="M-34 -144 L-20 -164 Q0 -160 20 -164 L34 -144 Z" fill="#faf2e2"/>
        <path d="M-46 -144 H46 L18 -82 H-18 Z" fill="${a}"/>
        <path d="M-28 -142 L-10 -86 M0 -142 V-86 M28 -142 L10 -86" stroke="#fff4e0" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"/>
        <path d="M44 -134 Q60 -132 54 -112 T32 -98" fill="none" stroke="${a}" stroke-width="6" stroke-linecap="round"/>`, 62);
    },

    mokapot(bay, item) {
      const a = esc(item.accent || '#cfc8bc');
      return wrap(bay, 186, 188, `
        <!-- 팔각 알루미늄 하부 보일러 (3면 패싯 입체감) -->
        <path d="M-40 -68 H40 L48 0 H-48 Z" fill="${a}"/>
        <path d="M-16 -68 H16 L20 0 H-20 Z" fill="#fffaf0" opacity=".25"/>
        <path d="M16 -68 H40 L48 0 H20 Z" fill="#4f4940" opacity=".18"/>
        <circle cx="-24" cy="-42" r="4.2" fill="url(#brass)"/>
        <!-- 상부 주전자 (3면 패싯 입체감) -->
        <path d="M-48 -144 H48 L36 -74 H-36 Z" fill="${a}"/>
        <path d="M-18 -144 H18 L14 -74 H-14 Z" fill="#fffaf0" opacity=".25"/>
        <path d="M18 -144 H48 L36 -74 H14 Z" fill="#4f4940" opacity=".18"/>
        <!-- 중앙 연결 링 & 뚜껑 & 꼭지 -->
        <rect x="-40" y="-76" width="80" height="10" rx="3" fill="#8f897e"/>
        <path d="M-46 -144 L0 -164 L46 -144 Z" fill="#e5dfd2"/>
        <circle cx="0" cy="-168" r="8" fill="#2b3440" stroke="#fff4df" stroke-opacity=".24" stroke-width="1.2"/>
        <!-- 또렷한 손잡이 (어두운 책장에서도 윤곽 선명) -->
        <path d="M44 -136 Q74 -136 70 -100 T42 -76" fill="none" stroke="#36404d" stroke-width="10" stroke-linecap="round"/>
        <path d="M46 -136 Q72 -136 68 -100" fill="none" stroke="#fff4df" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"/>
        <!-- 왼쪽 주둥이 -->
        <path d="M-48 -144 L-64 -136 L-45 -122 Z" fill="${a}"/>`, 62);
    },

    mug(bay, item) {
      const a = esc(item.accent || '#e8dcc8');
      return wrap(bay, 182, 172, `
        <!-- 원목 티코스터 받침 -->
        <ellipse cx="0" cy="-4" rx="54" ry="8" fill="#6b4b35"/>
        <g class="steam" fill="none" stroke="#fffaf0" stroke-width="3.8" stroke-linecap="round">
          <path d="M-14 -116 Q-24 -132 -14 -148 T-14 -166"/>
          <path d="M12 -116 Q2 -132 12 -148 T12 -166"/>
        </g>
        <!-- 손잡이 -->
        <path d="M42 -78 Q74 -78 68 -52 T40 -30" fill="none" stroke="${a}" stroke-width="11" stroke-linecap="round"/>
        <!-- 도자기 머그 바디 (하단 유약 투톤 + 광택) -->
        <path d="M-44 -100 H44 V-22 Q44 -5 26 -5 H-26 Q-44 -5 -44 -22 Z" fill="${a}"/>
        <path d="M-44 -32 H44 V-22 Q44 -5 26 -5 H-26 Q-44 -5 -44 -22 Z" fill="#c7b296" opacity=".48"/>
        <path d="M-32 -88 V-24" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="0" cy="-100" rx="44" ry="9" fill="#fffdf6"/>
        <ellipse cx="0" cy="-100" rx="35" ry="6" fill="#5a3829"/>`, 62);
    },

    teapot(bay, item) {
      const a = esc(item.accent || '#55786a');
      return wrap(bay, 220, 166, `
        <!-- 대나무 원형 티받침(트리벳) -->
        <ellipse cx="0" cy="-5" rx="62" ry="8" fill="#8f6742"/>
        <ellipse cx="0" cy="-7" rx="56" ry="5.5" fill="#b38859"/>
        <!-- 우아한 S자 주둥이 -->
        <path d="M-48 -42 C-72 -44 -86 -68 -84 -92 C-84 -98 -90 -100 -94 -100" fill="none" stroke="${a}" stroke-width="13" stroke-linecap="round"/>
        <path d="M-54 -46 C-74 -50 -84 -70 -84 -90" fill="none" stroke="#fff6e0" stroke-opacity=".2" stroke-width="2.5" stroke-linecap="round"/>
        <!-- 곡선형 도자기 손잡이 -->
        <path d="M46 -84 C84 -86 92 -52 72 -32 C62 -22 48 -24 42 -26" fill="none" stroke="${a}" stroke-width="10.5" stroke-linecap="round"/>
        <!-- 낮은 배모양 아티장 도자기 티팟 본체 + 입체 음영/광택 -->
        <path d="M-40 -10 C-62 -24 -64 -68 -42 -94 H42 C64 -68 62 -24 40 -10 Z" fill="${a}"/>
        <path d="M18 -94 H42 C64 -68 62 -24 40 -10 H16 C36 -26 38 -66 18 -94 Z" fill="#13211b" opacity=".2"/>
        <path d="M-44 -76 C-52 -58 -50 -36 -38 -20" fill="none" stroke="#ffffff" stroke-opacity=".28" stroke-width="4.5" stroke-linecap="round"/>
        <!-- 상단 단차 & 뚜껑 & 원목 꼭지 -->
        <ellipse cx="0" cy="-94" rx="42" ry="7.5" fill="#3f5c50"/>
        <path d="M-32 -94 C-28 -110 28 -110 32 -94 Z" fill="${a}"/>
        <circle cx="0" cy="-114" r="9" fill="#7c563a"/>
        <circle cx="-2.5" cy="-116" r="2.8" fill="#fff4df" opacity=".28"/>`, 78);
    },

    matcha(bay, item) {
      const a = esc(item.accent || '#79a85d');
      return wrap(bay, 214, 152, `
        <!-- 뒤쪽 대나무 차시(차샤쿠) -->
        <path d="M-86 -82 L26 -70" stroke="#d9bc82" stroke-width="5" stroke-linecap="round"/>
        <path d="M-86 -82 Q-92 -80 -90 -74" fill="none" stroke="#c7a565" stroke-width="4.5" stroke-linecap="round"/>
        <!-- 핸드메이드 흑유 도자기 다완(말차 그릇) -->
        <path d="M-74 -68 H36 C34 -24 18 0 -19 0 C-56 0 -72 -24 -74 -68 Z" fill="#2c3533" stroke="#fff4df" stroke-opacity=".14" stroke-width="1.2"/>
        <path d="M-56 -56 C-58 -32 -48 -14 -34 -6" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="4" stroke-linecap="round"/>
        <rect x="-38" y="-6" width="38" height="6" rx="2" fill="#1d2422"/>
        <!-- 다완 림 & 풍성한 비취빛 말차 거품 -->
        <ellipse cx="-19" cy="-68" rx="55" ry="12" fill="#3e4b47"/>
        <ellipse cx="-19" cy="-68" rx="47" ry="8.5" fill="${a}"/>
        <g fill="#b4db96" opacity=".62">
          <circle cx="-38" cy="-68" r="3"/><circle cx="-26" cy="-71" r="2.2"/><circle cx="-6" cy="-66" r="2.6"/><circle cx="8" cy="-69" r="2"/>
        </g>
        <!-- 정교한 대나무 차선(거품기) + 검은 실 매듭 -->
        <g transform="translate(64 0)">
          <rect x="-11" y="-108" width="22" height="40" rx="7" fill="#d9b97e"/>
          <path d="M-11 -76 H11" stroke="#2c241d" stroke-width="3.2"/>
          <path d="M-24 -6 C-28 -42 -20 -62 -11 -70 H11 C20 -62 28 -42 24 -6 Q0 2 -24 -6 Z" fill="#ebd29e"/>
          <g stroke="#997942" stroke-width="1.6" stroke-linecap="round">
            <path d="M-16 -66 C-22 -42 -22 -22 -18 -4"/>
            <path d="M-10 -68 C-13 -42 -13 -22 -11 -2"/>
            <path d="M-3 -69 V-1"/>
            <path d="M4 -69 V-1"/>
            <path d="M11 -68 C13 -42 13 -22 11 -2"/>
            <path d="M16 -66 C22 -42 22 -22 18 -4"/>
          </g>
        </g>`, 88);
    },

    wine(bay, item) {
      const a = esc(item.accent || '#8c2f3b');
      return wrap(bay, 188, 188, `
        <!-- 다크 에메랄드 와인병 (어두운 책장에서도 유리 림 광택 선명) -->
        <g transform="translate(-26 0)">
          <path d="M-28 0 V-92 C-28 -110 -12 -116 -11 -132 V-166 H11 V-132 C12 -116 28 -110 28 -92 V0 Z" fill="#2d4c3e" stroke="#fff7e8" stroke-opacity=".22" stroke-width="1.3"/>
          <rect x="-12" y="-168" width="24" height="18" rx="2" fill="${a}"/>
          <rect x="-22" y="-82" width="44" height="44" rx="2.5" fill="#f5ebda"/>
          <circle cx="0" cy="-64" r="6" fill="${a}" opacity=".85"/>
          <path d="M-12 -50 H12" stroke="#6c5e50" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M-18 -96 V-12" stroke="#fff" stroke-opacity=".22" stroke-width="3.2" stroke-linecap="round"/>
        </g>
        <!-- 크리스탈 와인잔 -->
        <g transform="translate(42 0)">
          <ellipse cx="0" cy="-3" rx="21" ry="4" fill="#e5f2f7" opacity=".62"/>
          <rect x="-2.8" y="-54" width="5.6" height="51" fill="#e5f2f7" opacity=".58"/>
          <path d="M-26 -108 H26 C26 -64 16 -52 0 -52 C-16 -52 -26 -64 -26 -108 Z" fill="#e5f2f7" fill-opacity=".24" stroke="#fff7e8" stroke-opacity=".52" stroke-width="2"/>
          <path d="M-22 -80 Q0 -76 22 -80 C20 -60 12 -54 0 -54 C-12 -54 -20 -60 -22 -80 Z" fill="${a}" opacity=".92"/>
          <path d="M-16 -98 C-16 -80 -12 -68 -8 -62" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="2.4" stroke-linecap="round"/>
        </g>`, 70);
    },

    whiskey(bay, item) {
      const a = esc(item.accent || '#c9782e');
      return wrap(bay, 174, 152, `
        <!-- 컷 크리스탈 온더락 글라스 외곽 -->
        <path d="M-48 -110 H48 L41 -6 Q40 0 32 0 H-32 Q-40 0 -41 -6 Z" fill="#e5f2f7" fill-opacity=".22" stroke="#fff7e8" stroke-opacity=".52" stroke-width="2.2"/>
        <!-- 두꺼운 크리스탈 유리 바닥 -->
        <path d="M-41 -18 H41 L40 -6 Q39 0 32 0 H-32 Q-39 0 -40 -6 Z" fill="#ffffff" opacity=".24"/>
        <!-- 호박빛 위스키 액체 & 수면 -->
        <path d="M-43 -62 Q0 -57 43 -62 L40 -18 H-40 Z" fill="${a}" opacity=".9"/>
        <ellipse cx="0" cy="-62" rx="43" ry="6" fill="#e39a4b" opacity=".88"/>
        <!-- 투명하게 빛나는 입체 빅 아이스 큐브 -->
        <g transform="translate(-4 -44) rotate(-8)">
          <rect x="-18" y="-18" width="36" height="34" rx="5" fill="#fff9ed" fill-opacity=".38" stroke="#fffaf0" stroke-opacity=".68" stroke-width="1.6"/>
          <path d="M-14 -12 H10 L-8 8 Z" fill="#ffffff" opacity=".32"/>
        </g>
        <!-- 글라스 커팅 패싯 광택 -->
        <path d="M-36 -102 L-32 -22 M-18 -96 L-16 -22 M28 -102 L25 -22" stroke="#ffffff" stroke-opacity=".26" stroke-width="2.4" stroke-linecap="round"/>
        <!-- 잔 림에 걸친 오렌지 필 트위스트 -->
        <path d="M22 -112 C34 -122 50 -116 48 -102 C46 -92 34 -90 28 -96" fill="none" stroke="#eb8534" stroke-width="5.5" stroke-linecap="round"/>
        <ellipse cx="0" cy="-110" rx="48" ry="6" fill="none" stroke="#fff9eb" stroke-opacity=".58" stroke-width="1.8"/>`, 58);
    },

    cake(bay, item) {
      const a = esc(item.accent || '#d95d54');
      const seeds = [
        [1, -107, -25], [7, -110, -15], [14, -111, 5], [21, -108, 20], [8, -102, -10],
        [16, -103, 10], [22, -100, 25], [6, -96, -20], [13, -96, 0], [18, -93, 20]
      ];
      const seedMarkup = seeds.map(([x, y, rot]) => `<ellipse cx="${x}" cy="${y}" rx=".82" ry="1.48" transform="rotate(${rot} ${x} ${y})"/>`).join('');
      return wrap(bay, 212, 146, `
        <defs>
          <clipPath id="cakeFront-${bay.id}">
            <path d="M-57 -55 Q0 -50 56 -58 L51 -10 Q0 -8 -51 -10 Z"/>
          </clipPath>
          <clipPath id="cakeSide-${bay.id}">
            <path d="M-57 -55 L3 -95 L5 -50 L-51 -10 Z"/>
          </clipPath>
        </defs>

        <!-- porcelain dessert plate with a thin warm gilt line -->
        <ellipse cx="0" cy="-7" rx="89" ry="11.5" fill="#d5c9b7"/>
        <ellipse cx="0" cy="-11" rx="89" ry="11.8" fill="#f7f0e3"/>
        <ellipse cx="0" cy="-11" rx="86.5" ry="10.8" fill="none" stroke="#d2b176" stroke-width="1.15" opacity=".68"/>
        <ellipse cx="0" cy="-11" rx="65" ry="7.6" fill="#eae0cd"/>
        <path d="M-72 -15 C-49 -22.2 -17 -23 8 -22.2" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity=".58"/>
        <path d="M62 -7.5 C74 -10 82 -12.5 86 -16" fill="none" stroke="#bfb19d" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>
        <g fill="#fffaf0" opacity=".85">
          <circle cx="-68" cy="-11.6" r="1.35"/><circle cx="-61" cy="-14.4" r=".9"/><circle cx="70" cy="-13" r="1.1"/>
          <circle cx="56" cy="-7.2" r="1.2"/><circle cx="-54" cy="-5.8" r=".85"/>
        </g>

        <!-- soft contact shadow, then the three visible planes of the wedge -->
        <ellipse cx="3" cy="-10" rx="58" ry="6.8" fill="#4b3325" opacity=".22"/>
        <path d="M-57 -45 L-63 -12 L-49 -9 L-46 -38 Z" fill="#503626" opacity=".1"/>

        <!-- left cut wall: sponge and cream layers follow the receding depth vector -->
        <g clip-path="url(#cakeSide-${bay.id})">
          <path d="M-62 -57 L7 -101 L8 -48 L-55 -7 Z" fill="#dfb37b"/>
          <path d="M-59 -56 L5 -98 L5 -90 L-57 -48 Z" fill="#eee2d1"/>
          <path d="M-57 -48 L6 -90 L6 -76 L-53 -34 Z" fill="#e5bd86"/>
          <path d="M-53 -34 L6 -76 L6 -64 L-47 -22 Z" fill="#f3e5d2"/>
          <path d="M-47 -22 L5 -64 L5 -50 L-51 -10 Z" fill="#d9aa71"/>
          <path d="M-57 -48 L6 -90 M-53 -34 L6 -76 M-47 -22 L5 -64" fill="none" stroke="#c6a071" stroke-width="1.35" opacity=".7"/>
          <path d="M-55 -50 L4 -87" fill="none" stroke="#fffdf7" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>
          <g opacity=".92">
            <ellipse cx="-33" cy="-44.5" rx="6.2" ry="4.4" transform="rotate(-28 -33 -44.5)" fill="${a}"/>
            <ellipse cx="-33" cy="-44.5" rx="4.3" ry="2.8" transform="rotate(-28 -33 -44.5)" fill="#ffc9b3"/>
            <ellipse cx="-33" cy="-44.5" rx="1.9" ry="1.3" transform="rotate(-28 -33 -44.5)" fill="#fff1e1"/>
            <ellipse cx="-13" cy="-56.5" rx="5.7" ry="3.9" transform="rotate(-28 -13 -56.5)" fill="${a}"/>
            <ellipse cx="-13" cy="-56.5" rx="3.8" ry="2.4" transform="rotate(-28 -13 -56.5)" fill="#ffc9b3"/>
            <ellipse cx="-13" cy="-56.5" rx="1.7" ry="1.05" transform="rotate(-28 -13 -56.5)" fill="#fff1e1"/>
          </g>
          <g fill="#8e693e" opacity=".42">
            <circle cx="-43" cy="-33" r=".8"/><circle cx="-36" cy="-24" r="1"/><circle cx="-25" cy="-30" r=".8"/>
            <circle cx="-20" cy="-18" r="1"/><circle cx="-8" cy="-29" r=".7"/><circle cx="0" cy="-39" r=".9"/>
          </g>
          <path d="M4 -98 L6 -49 L-52 -7" fill="none" stroke="#4c2f20" stroke-width="5.5" opacity=".11"/>
          <path d="M-51 -10 L5 -50" fill="none" stroke="#845c38" stroke-width="2.4" opacity=".4"/>
        </g>

        <!-- front cut face: airy sponge, thick cream and jewel-like strawberry cross-sections -->
        <g clip-path="url(#cakeFront-${bay.id})">
          <rect x="-64" y="-64" width="130" height="60" fill="#efc993"/>
          <rect x="-64" y="-34.5" width="130" height="11.8" fill="#fff5e5"/>
          <path d="M-64 -34.7 C-48 -34 -36 -36 -22 -34.5 C-8 -33 6 -35.5 21 -34.2 C35 -33 48 -35.2 64 -34.2 L64 -35.5 C48 -36.3 35 -34.2 21 -35.4 C6 -36.7 -8 -34.2 -22 -35.8 C-36 -37.2 -48 -35.2 -64 -36 Z" fill="#fffdf8" opacity=".75"/>
          <path d="M-64 -22.7 C-47 -23.6 -33 -21.8 -17 -22.9 C0 -24 15 -22.1 30 -23.1 C44 -23.9 54 -22.4 64 -23.2 L64 -22 C54 -21.2 44 -22.7 30 -21.9 C15 -20.8 0 -22.7 -17 -21.7 C-33 -20.5 -47 -22.4 -64 -21.5 Z" fill="#b99362" opacity=".46"/>
          <path d="M-61 -35 C-48 -34 -36 -36 -23 -34.5 C-8 -33 6 -35.4 21 -34.2 C35 -33 48 -35 61 -34.2" fill="none" stroke="#dcc8ae" stroke-width="1.25" opacity=".8"/>
          <g fill="#c38d55" opacity=".48">
            <circle cx="-45" cy="-40.4" r=".95"/><circle cx="-30" cy="-39" r="1.15"/><circle cx="-18" cy="-43" r=".8"/>
            <circle cx="-5" cy="-39.2" r="1.1"/><circle cx="9" cy="-41.5" r=".85"/><circle cx="25" cy="-38.8" r="1.2"/>
            <circle cx="38" cy="-40.5" r=".8"/><circle cx="48" cy="-42.4" r="1.0"/>
            <circle cx="-42" cy="-18" r="1.05"/><circle cx="-29" cy="-15.6" r=".85"/><circle cx="-11" cy="-19" r="1.1"/>
            <circle cx="5" cy="-16" r=".9"/><circle cx="22" cy="-18.2" r="1.05"/><circle cx="39" cy="-15.2" r=".85"/><circle cx="46" cy="-18.7" r=".7"/>
          </g>
          <g fill="#ffe5bc" opacity=".72">
            <circle cx="-37" cy="-43" r=".7"/><circle cx="-24" cy="-36.6" r=".65"/><circle cx="0" cy="-42" r=".7"/>
            <circle cx="17" cy="-38.4" r=".6"/><circle cx="33" cy="-42.5" r=".7"/><circle cx="44" cy="-36.2" r=".6"/>
            <circle cx="-35" cy="-15.2" r=".65"/><circle cx="-17" cy="-13.6" r=".65"/><circle cx="14" cy="-17.8" r=".6"/><circle cx="30" cy="-14.3" r=".65"/>
          </g>
          <g>
            <g transform="rotate(-8 -35 -28.4)">
              <ellipse cx="-35" cy="-28.4" rx="6.2" ry="4.35" fill="${a}"/>
              <ellipse cx="-35" cy="-28.4" rx="4.3" ry="2.9" fill="#ffc2ad"/>
              <ellipse cx="-35" cy="-28.4" rx="1.8" ry="1.25" fill="#fff2e4"/>
              <g fill="#ffe5aa"><circle cx="-39" cy="-28.8" r=".55"/><circle cx="-37.5" cy="-26.5" r=".5"/><circle cx="-32" cy="-26.7" r=".5"/></g>
            </g>
            <g transform="rotate(5 -10 -27.8)">
              <ellipse cx="-10" cy="-27.8" rx="7" ry="4.7" fill="${a}"/>
              <ellipse cx="-10" cy="-27.8" rx="4.9" ry="3.15" fill="#ffc5b0"/>
              <ellipse cx="-10" cy="-27.8" rx="2.1" ry="1.35" fill="#fff2e4"/>
              <g fill="#ffe5aa"><circle cx="-15" cy="-28.2" r=".6"/><circle cx="-12.5" cy="-25.6" r=".55"/><circle cx="-7" cy="-25.6" r=".5"/><circle cx="-4.5" cy="-28.3" r=".55"/></g>
            </g>
            <g transform="rotate(-5 18 -28.2)">
              <ellipse cx="18" cy="-28.2" rx="6.3" ry="4.4" fill="${a}"/>
              <ellipse cx="18" cy="-28.2" rx="4.4" ry="2.9" fill="#ffc3ad"/>
              <ellipse cx="18" cy="-28.2" rx="1.85" ry="1.2" fill="#fff2e4"/>
              <g fill="#ffe5aa"><circle cx="14" cy="-28.9" r=".55"/><circle cx="16" cy="-26.5" r=".5"/><circle cx="21" cy="-26.8" r=".5"/></g>
            </g>
            <g transform="rotate(9 38 -28.7)">
              <ellipse cx="38" cy="-28.7" rx="5.2" ry="4.05" fill="${a}"/>
              <ellipse cx="38" cy="-28.7" rx="3.5" ry="2.65" fill="#ffc4ae"/>
              <ellipse cx="38" cy="-28.7" rx="1.45" ry="1.05" fill="#fff2e4"/>
              <g fill="#ffe5aa"><circle cx="35.2" cy="-29" r=".45"/><circle cx="40.2" cy="-26.9" r=".45"/></g>
            </g>
          </g>

          <!-- thick, softly dripping cream layer over the cut face -->
          <path d="M-64 -62 L64 -66 L61 -50.5 C56 -47.6 51.5 -52.2 45.5 -50 C40 -48 36.5 -52.4 31.5 -51.3 C26.5 -49.6 22 -53.2 17 -52.2 C11 -50.3 8 -53.3 2 -52.1 C-4 -48.5 -8 -51.2 -14 -51.2 C-20 -47.3 -24.5 -51.3 -30 -49.3 C-36 -46.2 -40.2 -51 -46 -48.2 C-52 -45.2 -57 -52 -64 -49.2 Z" fill="#fffaf1"/>
          <path d="M-60 -53 C-42 -49.8 -23 -50.5 -7 -49.4 C10 -48.3 31 -51 53 -52.6" fill="none" stroke="#fffefb" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
          <path d="M-55 -52 C-43 -49.5 -30 -50 -18 -49.6" fill="none" stroke="#e6d7c2" stroke-width="1.2" stroke-linecap="round" opacity=".6"/>
          <path d="M-51 -10 Q0 -8 51 -10" fill="none" stroke="#9b754c" stroke-width="2.6" stroke-linecap="round" opacity=".45"/>
          <path d="M-57 -55 Q0 -50 56 -58" fill="none" stroke="#fffdf8" stroke-width="2.4" stroke-linecap="round"/>
        </g>

        <!-- frosted triangular top plane and its right-hand shade -->
        <path d="M-57 -55 Q0 -50 56 -58 L3 -95 Z" fill="#fff9ef"/>
        <path d="M3 -95 L56 -58 Q36 -54 14 -53 Z" fill="#8e7a63" opacity=".14"/>
        <path d="M-57 -55 L3 -95" fill="none" stroke="#fffdf8" stroke-width="1.9" stroke-linecap="round" opacity=".8"/>
        <path d="M-57 -55 Q0 -50 56 -58" fill="none" stroke="#fffefb" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M-47 -57 C-43 -58.5 -39 -57.5 -36 -60 M-45 -55.5 C-40 -57 -38 -54.8 -34 -56" fill="none" stroke="#cdbca7" stroke-width="1" stroke-linecap="round" opacity=".55"/>

        <!-- strawberry coulis zig-zag on the frosting -->
        <g fill="none" stroke="${a}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M-51 -58.8 C-43 -62 -39 -59.4 -33 -63.2 C-26 -67.2 -21 -64 -15 -67.4 C-9 -70.6 -4 -67.8 1 -71.2" stroke-width="3.1" opacity=".9"/>
          <path d="M-53 -56.5 C-46 -59.2 -41 -57.8 -36 -60.5 C-31 -63.2 -27 -61.7 -23 -64.4" stroke-width="1.5" opacity=".7"/>
          <path d="M25 -57.7 C29 -60.5 32 -61.2 35 -63.7 C38 -66.2 41 -65.2 43 -67" stroke-width="2.8" opacity=".82"/>
        </g>
        <g fill="#fff7ea">
          <circle cx="-15.5" cy="-62.8" r="1.55"/><circle cx="-8" cy="-62.3" r="1.2"/><circle cx="46.5" cy="-60" r="1.25"/>
          <circle cx="40.5" cy="-57.2" r="1.05"/><circle cx="-42" cy="-55.4" r="1.15"/>
        </g>

        <!-- tiny front-left cream rosette on the top surface -->
        <ellipse cx="-30.5" cy="-60.6" rx="11.5" ry="3.3" fill="#584131" opacity=".18"/>
        <path d="M-41 -62 C-43 -66.8 -38 -70.8 -32 -70 C-28 -73 -22 -69.8 -22 -65.8 C-18.5 -64.2 -18.8 -60.5 -23.5 -58.7 C-28 -55.5 -36 -56.3 -39 -59.5 Z" fill="#f4e9d8"/>
        <path d="M-38.5 -65.5 C-40.5 -69.6 -36 -73.5 -31 -72.5 C-27 -75 -22.2 -72.2 -22 -68 C-18.5 -66.2 -21 -62.6 -25 -62.2 C-29 -59.2 -35 -60.2 -38.5 -63 Z" fill="#fffaf0"/>
        <path d="M-34.5 -69 C-35.5 -73 -31 -76 -28 -74 C-24.5 -75 -21.2 -71.4 -24 -68 C-27 -66 -31 -66 -34.5 -69 Z" fill="#fffdf7"/>
        <g fill="none" stroke="#d2bda2" stroke-width="1.35" stroke-linecap="round" opacity=".8">
          <path d="M-37 -63.1 Q-32 -59 -26 -62.1"/>
          <path d="M-34.2 -68.2 Q-29 -65 -23.6 -68.2"/>
          <path d="M-31 -71.2 Q-27 -69.3 -24.8 -71.8"/>
        </g>
        <path d="M-38 -66.5 Q-35 -71.5 -30 -72.5" fill="none" stroke="#fff" stroke-width="1.35" stroke-linecap="round" opacity=".75"/>

        <!-- large piped cream rosette: contact shadow and generously ruffled base -->
        <ellipse cx="12.5" cy="-66.8" rx="25" ry="7.2" fill="#473326" opacity=".21"/>
        <ellipse cx="10.5" cy="-68.8" rx="22.5" ry="6.3" fill="#eaddca" opacity=".85"/>
        <path d="M-8 -69 C-11 -75 -5 -81 2 -79 C7 -83 16 -82 20 -78 C27 -82 35 -77 32 -71 C37 -66 33 -61 26 -61 C20 -58 12 -59 7 -62 C1 -59 -6 -61 -9 -65 C-13 -66 -12 -69 -8 -69 Z" fill="#f6ebda"/>
        <path d="M-6.5 -70 C-8.5 -74.5 -4 -78.7 1 -77.5 C6 -80.5 13 -80 17 -77 C23 -80.4 31 -77 30 -71.5 C35 -67 31 -62.8 25.5 -62.5 C20 -59.8 13 -60.6 9 -63.4 C3 -60.3 -4 -62.5 -7 -66 C-10.7 -66.4 -9.8 -69.2 -6.5 -70 Z" fill="#fffaf1"/>
        <g fill="none" stroke="#d3bea4" stroke-width="1.5" stroke-linecap="round" opacity=".82">
          <path d="M-5.8 -68.5 Q-3 -73.6 2.5 -73.7 Q6.5 -77 12 -75.5"/>
          <path d="M14 -78.5 Q21 -81 26 -76.5 Q30.5 -74.5 29.2 -69"/>
          <path d="M29 -64 Q24 -60.7 19 -62.5"/>
          <path d="M8.5 -63.8 Q3.5 -62 -1 -66"/>
        </g>
        <g fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity=".82">
          <path d="M-5.2 -73 Q-2 -77.7 4 -77.6 M14 -81 Q20 -82.6 26 -79.5"/>
          <path d="M28.5 -73 Q33 -68 30 -64.5 M2.5 -63.2 Q-2 -65 -4.5 -67.6"/>
        </g>
        <path d="M-1.8 -78.8 C-2.6 -84 2.4 -88.7 8.2 -86.8 C13.2 -90 20 -87.7 23 -83.6 C28.8 -82 29.6 -76.8 25 -74.8 C19.2 -72.8 13.4 -74 9.2 -77 C5 -74 0 -75 -1.8 -78.8 Z" fill="#fffaf0"/>
        <g fill="none" stroke="#d2bda2" stroke-width="1.45" stroke-linecap="round" opacity=".82">
          <path d="M.5 -81.7 C4 -85.3 11.2 -84.4 14.2 -80.5"/>
          <path d="M8 -87.2 C13 -89 18.3 -87 21 -83.3"/>
          <path d="M24.1 -80.4 Q22.6 -76.8 18 -76.2"/>
        </g>
        <path d="M1.2 -84.7 Q4 -88.3 8 -87.9" fill="none" stroke="#fff" stroke-width="1.45" stroke-linecap="round"/>

        <!-- ripe strawberry nestled into the cream, not hovering -->
        <path d="M0 -111 C1 -117 7 -120 12 -116 C17 -120 24 -117 24 -111 C27 -104 22 -97 16 -91 C14 -89 12 -88 10 -87 C7 -90 3 -94 -1 -100 C-5 -106 -4 -109 0 -111 Z" fill="${a}"/>
        <path d="M13 -118.2 C19 -117.6 23.6 -114.3 24 -110 C27 -104 22 -97 16 -91 C14 -89 12 -88 10 -87 C14 -93 18 -99 19 -106 C19 -111 17 -115.2 13 -118.2 Z" fill="#662326" opacity=".28"/>
        <path d="M1 -111 C3 -114 6 -115.5 9 -114.7 C5 -109 4 -103 6 -98 C2 -102 0 -106 1 -111 Z" fill="#ffd6c4" opacity=".38"/>
        <ellipse cx="3.8" cy="-113.2" rx="1.8" ry="2.7" transform="rotate(24 3.8 -113.2)" fill="#ffffff" opacity=".58"/>
        <path d="M-1.5 -103.8 C.4 -100 3.5 -96 7 -93" fill="none" stroke="#ffb8a1" stroke-width="1.3" stroke-linecap="round" opacity=".52"/>
        <g fill="#ffe3a0">${seedMarkup}</g>
        <!-- green calyx and stem at the crown -->
        <path d="M12 -116 C8 -121 4 -122.8 0 -122.7 C2 -119 5 -117 9 -116 Z" fill="#4d7b47"/>
        <path d="M12 -116 C15 -121.7 19.5 -123.4 24 -122.2 C22 -118.3 18 -116.2 14 -115.3 Z" fill="#5e8e52"/>
        <path d="M11 -115 C6 -115 2 -112 0 -109 C5 -109.8 8 -111.5 11 -113.7 Z" fill="#42703f"/>
        <path d="M13 -115 C18 -114.2 21.2 -112.2 23 -109 C19 -109.7 15 -111.2 12 -113.6 Z" fill="#376139"/>
        <path d="M12 -117 L14 -125" fill="none" stroke="#466e40" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M12.7 -117.5 L14 -123.5" fill="none" stroke="#8eb47c" stroke-width=".9" stroke-linecap="round" opacity=".8"/>

        <!-- top piping encircles the berry's bottom, making the contact physical -->
        <path d="M-2.5 -93.4 C-3 -99 2.2 -102.5 7.1 -99.4 C10.6 -103.4 17.2 -103 21 -98.3 C27.2 -100 31.4 -94.2 27 -89 C25 -84.3 18 -82.5 13.1 -85.6 C8 -82.4 2 -86.2 .3 -90.3 C-4 -90.1 -4 -92.3 -2.5 -93.4 Z" fill="#fffaf0"/>
        <path d="M-1.3 -93 C-1.6 -97 2.8 -99.6 6.4 -97 C9.8 -100.1 15.4 -100.2 18.4 -96.8 C23 -98.2 26.5 -94.4 23.7 -90.8 C21.7 -86.7 16.4 -86.2 12.5 -88.7 C8.2 -85.8 3.5 -88.1 2.4 -91.7 C-.2 -91.2 -1.6 -92.2 -1.3 -93 Z" fill="#fffdf8"/>
        <g fill="none" stroke="#d4bfa5" stroke-width="1.4" stroke-linecap="round" opacity=".82">
          <path d="M-1.5 -91.3 Q1.2 -96 6 -95.4 Q9.5 -98.4 13.5 -96.1 Q17.6 -97.7 20.3 -94.7"/>
          <path d="M20.5 -92.2 Q22.7 -88.8 18.4 -87.8 M5 -88.4 Q8 -86.3 11 -87.5"/>
        </g>
        <path d="M3.8 -99.1 Q6.4 -100.7 8.8 -98.8" fill="none" stroke="#fff" stroke-width="1.35" stroke-linecap="round"/>

        <!-- a small mint sprig tucked against the rosette base -->
        <path d="M28 -66.6 C33 -70 39 -69.6 42 -66.4 C37 -64.2 32 -64.4 28 -66.6 Z" fill="#4f7e53"/>
        <path d="M29 -67 C32.5 -63.2 37 -61.5 41 -61.2 C38.4 -65 34.4 -67 29 -67 Z" fill="#66935c"/>
        <path d="M30 -66.5 C34 -67.5 37 -67.3 40 -66.5 M30.5 -66.8 C34 -64.8 36.5 -63.5 39.5 -62.3" fill="none" stroke="#9bc28b" stroke-width=".9" stroke-linecap="round" opacity=".75"/>

        <!-- crunchy crumbs and sugar pearls scattered on the plate -->
        <g fill="#ecc790">
          <circle cx="-65" cy="-10.2" r="2.1"/><circle cx="-59" cy="-8.9" r="1.4"/><circle cx="-55" cy="-11.2" r="1.1"/>
          <circle cx="58" cy="-9.2" r="1.7"/><circle cx="63" cy="-11" r="1.1"/>
        </g>
        <g fill="#fffaf0">
          <circle cx="-51" cy="-12" r="1.1"/><circle cx="-66" cy="-13.2" r=".8"/><circle cx="52" cy="-12.4" r=".9"/>
        </g>
      `, 87);
    },

    croissant(bay, item) {
      const a = esc(item.accent || '#d9934c');
      return wrap(bay, 206, 134, `
        <!-- 2.5D 도자기 디저트 접시 -->
        <ellipse cx="0" cy="-5" rx="88" ry="12" fill="#cfc3ae"/>
        <ellipse cx="0" cy="-9" rx="88" ry="13.5" fill="#f7f0e2"/>
        <ellipse cx="0" cy="-9" rx="66" ry="8.8" fill="#eae0cd"/>
        <path d="M-76 -11 Q0 -3 76 -11" fill="none" stroke="#fffdf7" stroke-opacity=".7" stroke-width="1.4"/>
        <ellipse cx="0" cy="-13" rx="68" ry="8.5" fill="#5c3d20" opacity=".28"/>
        <!-- 양 끝 살짝 말린 바삭한 뿔 (좌/우 팁) -->
        <path d="M-76 -22 C-84 -32 -76 -46 -62 -52 L-44 -20 C-56 -12 -70 -14 -76 -22 Z" fill="#ba7130"/>
        <path d="M76 -22 C84 -32 76 -46 62 -52 L44 -20 C56 -12 70 -14 76 -22 Z" fill="#a86226"/>
        <!-- 좌/우 2단 페이스트리 롤 -->
        <path d="M-64 -26 C-68 -48 -52 -68 -30 -72 L-18 -18 C-40 -14 -58 -16 -64 -26 Z" fill="${a}"/>
        <path d="M64 -26 C68 -48 52 -68 30 -72 L18 -18 C40 -14 58 -16 64 -26 Z" fill="#c9803c"/>
        <!-- 중앙 도톰하게 부풀어 오른 버터 페이스트리 본체 -->
        <path d="M-36 -20 C-42 -50 -24 -84 0 -86 C24 -84 42 -50 36 -20 C24 -12 -24 -12 -36 -20 Z" fill="${a}"/>
        <!-- 겹겹이 말린 층의 구운 음영 -->
        <path d="M-36 -20 C-24 -12 24 -12 36 -20 C38 -30 35 -42 30 -52 C22 -28 -22 -28 -36 -20 Z" fill="#8f4f1c" opacity=".32"/>
        <path d="M-64 -26 C-54 -18 -40 -17 -26 -20 L-30 -27 C-44 -25 -56 -26 -64 -26 Z" fill="#854819" opacity=".35"/>
        <path d="M64 -26 C54 -18 40 -17 26 -20 L30 -27 C44 -25 56 -26 64 -26 Z" fill="#7a4116" opacity=".38"/>
        <!-- 페이스트리 결 경계선 -->
        <g fill="none" stroke="#824516" stroke-linecap="round" opacity=".52">
          <path d="M-31 -71 C-38 -52 -39 -34 -33 -19" stroke-width="3"/>
          <path d="M31 -71 C38 -52 39 -34 33 -19" stroke-width="3"/>
          <path d="M-56 -54 C-61 -42 -61 -30 -56 -20" stroke-width="2.6"/>
          <path d="M56 -54 C61 -42 61 -30 56 -20" stroke-width="2.6"/>
        </g>
        <!-- 황금 버터 윤기 & 하이라이트 -->
        <path d="M-24 -70 C-8 -84 10 -84 22 -68 C10 -74 -10 -74 -24 -70 Z" fill="#ffe0a6" opacity=".68"/>
        <path d="M-22 -54 C-6 -64 12 -64 24 -52" fill="none" stroke="#ffe5b4" stroke-opacity=".55" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M-50 -52 C-44 -60 -36 -65 -30 -66 M30 -66 C38 -64 46 -58 51 -50" fill="none" stroke="#ffdfa6" stroke-opacity=".58" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M-71 -34 C-68 -40 -63 -44 -58 -46" fill="none" stroke="#ffd899" stroke-opacity=".46" stroke-width="2" stroke-linecap="round"/>
        <!-- 접시 위 바삭한 부스러기 -->
        <g fill="#f0c888" opacity=".88">
          <circle cx="-46" cy="-10" r="2.2"/><circle cx="-36" cy="-8" r="1.3"/><circle cx="38" cy="-9" r="1.8"/><circle cx="52" cy="-11" r="1.4"/><circle cx="14" cy="-8" r="1.2"/>
        </g>`, 84);
    },

    donut(bay, item) {
      const a = esc(item.accent || '#e08982');
      const sprinkles = [
        [-46, -50, 14, '#fff4d8'], [-40, -61, -28, '#f7d56e'], [-27, -67, 22, '#fff4d8'], [-13, -71, -18, '#9ad1a6'],
        [4, -72, 30, '#f7d56e'], [21, -67, -34, '#fff4d8'], [36, -61, 16, '#d96578'], [47, -52, -18, '#f7d56e'],
        [50, -43, 10, '#fff4d8'], [41, -34, -70, '#9ad1a6'], [24, -36, 24, '#fff4d8'], [0, -38, -16, '#f7d56e'],
        [-25, -37, 32, '#d96578'], [-43, -43, 68, '#9ad1a6']
      ];
      const sprinkleMarkup = sprinkles.map(([x, y, rot, c]) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-2.6 0 H2.6" stroke="${c}" stroke-width="2.7" stroke-linecap="round"/><path d="M-1.8 -.7 H1.8" stroke="#ffffff" stroke-width=".7" stroke-linecap="round" opacity=".45"/></g>`).join('');
      return wrap(bay, 204, 122, `
        <!-- porcelain plate with a fine warm rim -->
        <ellipse cx="0" cy="-7" rx="87" ry="11.5" fill="#d4c9b8"/>
        <ellipse cx="0" cy="-11" rx="87" ry="11.8" fill="#f7f0e3"/>
        <ellipse cx="0" cy="-11" rx="84.5" ry="10.8" fill="none" stroke="#d1b074" stroke-width="1.1" opacity=".65"/>
        <ellipse cx="0" cy="-11" rx="64" ry="7.5" fill="#e9dfcc"/>
        <path d="M-71 -15 C-48 -22 -17 -23 9 -22" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity=".58"/>
        <path d="M60 -7.2 C73 -10 81 -13 85 -16.4" fill="none" stroke="#bcae9a" stroke-width="1.1" stroke-linecap="round" opacity=".65"/>
        <ellipse cx="2" cy="-10.2" rx="59" ry="9.7" fill="#503526" opacity=".22"/>
        <ellipse cx="7" cy="-11.5" rx="48" ry="6.8" fill="#3d291e" opacity=".15"/>

        <!-- plump raised-yeast dough body: shaded underside and softly lit bulge -->
        <path d="M-57 -47 C-60 -37 -56 -27 -49 -22 C-41 -15 -25 -10 -7 -10 H8 C25 -10 42 -15 51 -23 C58 -29 61 -38 58 -48 C53 -62 31 -72 0 -72 C-31 -72 -53 -62 -57 -47 Z" fill="#c8884a"/>
        <path d="M-55 -32 C-48 -19 -26 -11 0 -10 C25 -10 46 -18 55 -32 C47 -22 26 -15 0 -15 C-26 -15 -47 -22 -55 -32 Z" fill="#7b4723" opacity=".42"/>
        <path d="M-56 -39 C-50 -26 -31 -18 0 -16 C31 -18 50 -26 56 -39 C49 -27 29 -21 0 -20 C-29 -21 -49 -27 -56 -39 Z" fill="#efb874" opacity=".7"/>
        <path d="M-55 -35 C-50 -27 -38 -22 -24 -18" fill="none" stroke="#ffd9a1" stroke-width="2" stroke-linecap="round" opacity=".45"/>
        <!-- a few tiny fried-dough pores -->
        <g fill="#8d572d" opacity=".36">
          <ellipse cx="-48" cy="-33" rx="2.5" ry="1.6" transform="rotate(-22 -48 -33)"/>
          <ellipse cx="-43" cy="-24" rx="1.6" ry="1.1" transform="rotate(14 -43 -24)"/>
          <ellipse cx="47" cy="-30" rx="2.2" ry="1.4" transform="rotate(-18 47 -30)"/>
          <ellipse cx="39" cy="-20.5" rx="1.8" ry="1.1" transform="rotate(18 39 -20.5)"/>
        </g>
        <g fill="#ffd9a8" opacity=".52">
          <ellipse cx="-51" cy="-39" rx="2" ry="1.2" transform="rotate(-24 -51 -39)"/>
          <ellipse cx="48" cy="-35.5" rx="1.7" ry="1" transform="rotate(30 48 -35.5)"/>
          <ellipse cx="-31" cy="-16.5" rx="2.1" ry="1.1" transform="rotate(-12 -31 -16.5)"/>
          <ellipse cx="18" cy="-15" rx="1.8" ry="1" transform="rotate(10 18 -15)"/>
        </g>

        <!-- thick wavy glaze, with a soft offset shadow beneath it -->
        <path d="M-58 -47 C-58 -62 -31 -72 0 -72 C31 -72 58 -62 58 -47 C58 -39 53 -34 49 -33 C45 -32 44 -38 42 -39 C39 -40 39 -29 36 -24 C34 -20 30 -21 29 -26 C28 -31 27 -36 24 -36 C20 -36 21 -26 18 -22 C15 -18 11 -20 10 -26 C9 -32 6 -36 3 -35 C-1 -34 -2 -24 -6 -19 C-9 -15 -13 -18 -14 -24 C-15 -30 -17 -33 -21 -32 C-25 -31 -25 -22 -29 -19 C-33 -16 -37 -21 -38 -27 C-40 -33 -43 -35 -47 -33 C-52 -31 -54 -38 -58 -47 Z" fill="#4b2b25" opacity=".26" transform="translate(0 2.6)"/>
        <path d="M-58 -49 C-58 -64 -31 -74 0 -74 C31 -74 58 -64 58 -49 C58 -41 53 -36 49 -35 C45 -34 44 -40 42 -41 C39 -42 39 -31 36 -26 C34 -22 30 -23 29 -28 C28 -33 27 -38 24 -38 C20 -38 21 -28 18 -24 C15 -20 11 -22 10 -28 C9 -34 6 -38 3 -37 C-1 -36 -2 -26 -6 -21 C-9 -17 -13 -20 -14 -26 C-15 -32 -17 -35 -21 -34 C-25 -33 -25 -24 -29 -21 C-33 -18 -37 -23 -38 -29 C-40 -35 -43 -37 -47 -35 C-52 -33 -54 -40 -58 -49 Z" fill="${a}"/>
        <path d="M-45 -58 C-38 -66 -22 -71 -5 -73" fill="none" stroke="#fff7f1" stroke-width="4.4" stroke-linecap="round" opacity=".38"/>
        <path d="M-34 -61 C-28 -65 -21 -67 -14 -68" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".27"/>
        <ellipse cx="-31" cy="-63" rx="8.5" ry="3.1" transform="rotate(-24 -31 -63)" fill="#ffffff" opacity=".13"/>
        <!-- drip edge highlights and soft right-hand shading -->
        <g fill="none" stroke="#ffffff" stroke-linecap="round" opacity=".33">
          <path d="M34.5 -32 Q35 -27.5 33.5 -25" stroke-width="1.5"/>
          <path d="M16.8 -28.5 Q17 -24.5 15 -22.2" stroke-width="1.5"/>
          <path d="M-5.2 -24.5 Q-5 -20.5 -7.1 -19.2" stroke-width="1.5"/>
          <path d="M-29.2 -26.5 Q-28.2 -22 -30.2 -20.2" stroke-width="1.4"/>
        </g>
        <g fill="none" stroke="#632d33" stroke-linecap="round" opacity=".23">
          <path d="M38.8 -37 Q39.2 -30 36.7 -25.5" stroke-width="1.9"/>
          <path d="M20.3 -36.5 Q20.2 -27 18.2 -23.4" stroke-width="1.9"/>
          <path d="M-1.7 -34 Q-2.4 -25 -6 -20.3" stroke-width="1.8"/>
          <path d="M-24.8 -31.5 Q-25.7 -23 -29.2 -19.8" stroke-width="1.8"/>
        </g>
        <g fill="none" stroke="#6a3035" stroke-linecap="round" opacity=".2">
          <path d="M-54 -49 Q-47 -42 -38 -42 M38 -43 Q47 -44 54 -51" stroke-width="1.5"/>
        </g>

        <!-- deep torus hole: dark inner wall, cut rim and a glimpse of the plate -->
        <ellipse cx="0" cy="-48.4" rx="17.1" ry="8.4" fill="#5f3b25"/>
        <ellipse cx="0" cy="-46.2" rx="13.1" ry="5.6" fill="#d7cab7"/>
        <ellipse cx="0.5" cy="-47.7" rx="12.8" ry="4.2" fill="#493123" opacity=".42"/>
        <path d="M-14.5 -51.5 C-10.5 -56.1 1.2 -57.8 10.5 -55.6" fill="none" stroke="#d6a36d" stroke-width="2.4" stroke-linecap="round" opacity=".62"/>
        <path d="M-15 -54 C-10 -57.8 -1 -59.2 7 -58.1" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity=".34"/>
        <path d="M-10.5 -43.6 C-5 -41.5 4 -41.5 9.5 -43.8" fill="none" stroke="#f4e9d8" stroke-width="1.3" stroke-linecap="round" opacity=".42"/>

        <!-- fourteen rod sprinkles, following the curve of the glazed ring -->
        ${sprinkleMarkup}

        <!-- tiny sugar shine crumbs on the plate -->
        <g fill="#fffaf0" opacity=".88">
          <circle cx="-66" cy="-12.4" r="1"/><circle cx="-59" cy="-9.8" r=".8"/><circle cx="64" cy="-11.6" r="1.05"/>
          <circle cx="56" cy="-6.6" r=".75"/>
        </g>
        <g fill="#e9bf85" opacity=".85">
          <circle cx="-55" cy="-13.8" r="1.25"/><circle cx="-69" cy="-8.8" r=".9"/><circle cx="61" cy="-8.3" r="1.1"/>
        </g>
      `, 83);
    },

    macaron(bay, item) {
      const a = esc(item.accent || '#e69b8c');
      const mac = (cx, baseY, w, c, light, foot, ridge, filling) => {
        const r = w / 2;
        const n = Math.round(w / 6.2);
        let capsTop = '';
        let capsBottom = '';
        let ridgesTop = '';
        let ridgesBottom = '';
        for (let i = 0; i < n; i++) {
          const x = -r + 4.5 + i * (w - 9) / (n - 1);
          capsTop += `<circle cx="${f(x)}" cy="-18.5" r="2.45" fill="${foot}"/><circle cx="${f(x - .7)}" cy="-19.15" r=".65" fill="${light}" opacity=".5"/>`;
          capsBottom += `<circle cx="${f(x)}" cy="-15.4" r="2.45" fill="${foot}"/><circle cx="${f(x + .6)}" cy="-14.5" r=".6" fill="${light}" opacity=".42"/>`;
        }
        for (let x = -r + 6.5; x < r - 5.5; x += 5.25) {
          ridgesTop += `<path d="M${f(x)} -24.2 q1.45 2.4 0 4.8" fill="none" stroke="${ridge}" stroke-width="1.05" stroke-linecap="round" opacity=".4"/>`;
          ridgesBottom += `<path d="M${f(x)} -14.6 q1.45 2.4 0 4.8" fill="none" stroke="${ridge}" stroke-width="1.05" stroke-linecap="round" opacity=".38"/>`;
        }
        return `<g transform="translate(${f(cx)} ${f(baseY)})">
          <!-- lower domed shell, about half the height of the cookie -->
          <path d="M${f(-r + 1)} -11.5 Q0 -13.5 ${f(r - 1)} -11.5 C${f(r - 1)} -5.2 ${f(r * .6)} 0 0 0 C${f(-r * .6)} 0 ${f(-r + 1)} -5.2 ${f(-r + 1)} -11.5 Z" fill="${c}"/>
          <path d="M${f(r - 2.8)} -11.1 C${f(r - 3.1)} -4.9 ${f(r * .48)} 0 0 0 C${f(r * .3)} 0 ${f(r * .58)} -3 ${f(r * .61)} -10.4 Z" fill="#42221e" opacity=".13"/>
          <path d="M${f(-r * .53)} -9.2 Q${f(-r * .27)} -4.2 0 -2.9" fill="none" stroke="${light}" stroke-width="2.15" stroke-linecap="round" opacity=".55"/>
          <!-- chewy ruffled bottom foot: band, scallops and tiny vertical ruffles -->
          <rect x="${f(-r - .4)}" y="-15.5" width="${f(w + .8)}" height="6.5" rx="3.2" fill="${foot}"/>
          ${capsBottom}${ridgesBottom}
          <!-- chewy ruffled top foot -->
          <rect x="${f(-r - .4)}" y="-25" width="${f(w + .8)}" height="6.5" rx="3.2" fill="${foot}"/>
          ${capsTop}${ridgesTop}
          <path d="M${f(-r + 3)} -24.7 Q0 -22.8 ${f(r - 3)} -24.7" fill="none" stroke="${light}" stroke-width="1.25" stroke-linecap="round" opacity=".55"/>
          <!-- soft piped filling, narrower than the shells so the ruffles stay visible at each side -->
          <rect x="${f(-r + 7)}" y="-20" width="${f(w - 14)}" height="6" rx="3" fill="${filling}"/>
          <path d="M${f(-r + 10)} -14.1 Q0 -12.2 ${f(r - 10)} -14.1" fill="none" stroke="#5b413d" stroke-width="1.7" stroke-linecap="round" opacity=".16"/>
          <path d="M${f(-r + 11)} -18.35 Q0 -20.25 ${f(r - 11)} -18.35" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity=".72"/>
          <path d="M${f(-r + 15)} -16 Q${f(-r * .3)} -17 0 -16.8 Q${f(r * .35)} -16.9 ${f(r - 17)} -15.8" fill="none" stroke="${c}" stroke-width=".95" stroke-linecap="round" opacity=".28"/>
          <!-- smooth, domed top shell with a crisp flat rim -->
          <path d="M${f(-r + 1)} -23 C${f(-r + 1)} -33.2 ${f(-r * .58)} -40 0 -40 C${f(r * .58)} -40 ${f(r - 1)} -33.2 ${f(r - 1)} -23 Q0 -20.8 ${f(-r + 1)} -23 Z" fill="${c}"/>
          <path d="M${f(r * .17)} -40 C${f(r * .61)} -39.5 ${f(r - 1)} -33.5 ${f(r - 1)} -23.2 Q${f(r * .68)} -23.3 ${f(r * .48)} -27.2 C${f(r * .3)} -32.8 ${f(r * .2)} -36 ${f(r * .17)} -40 Z" fill="#42221e" opacity=".12"/>
          <path d="M${f(-r * .59)} -33.2 Q${f(-r * .37)} -37.8 ${f(-r * .07)} -38.35" fill="none" stroke="${light}" stroke-width="2.7" stroke-linecap="round" opacity=".8"/>
          <path d="M${f(-r * .36)} -36.2 Q${f(-r * .21)} -38.1 ${f(-r * .03)} -38.3" fill="none" stroke="#ffffff" stroke-width="1.15" stroke-linecap="round" opacity=".66"/>
          <path d="M${f(-r + 3.4)} -22.9 Q0 -20.7 ${f(r - 3.4)} -22.9" fill="none" stroke="${light}" stroke-width="1.1" stroke-linecap="round" opacity=".44"/>
          <g fill="#4d3028" opacity=".13">
            <circle cx="${f(-r * .26)}" cy="${f(-r * .42 - 23)}" r=".72"/>
            <circle cx="${f(r * .22)}" cy="${f(-r * .34 - 23)}" r=".6"/>
            <circle cx="${f(r * .04)}" cy="${f(-r * .2 - 31)}" r=".52"/>
          </g>
        </g>`;
      };
      return wrap(bay, 190, 138, `
        <!-- fine porcelain plate with a warm gilt edge -->
        <ellipse cx="0" cy="-6.8" rx="83" ry="11" fill="#d4c8b6"/>
        <ellipse cx="0" cy="-10.5" rx="83" ry="11.4" fill="#f7f0e3"/>
        <ellipse cx="0" cy="-10.5" rx="80.8" ry="10.4" fill="none" stroke="#d0af72" stroke-width="1.1" opacity=".65"/>
        <ellipse cx="0" cy="-10.5" rx="61" ry="7.4" fill="#e9dfcc"/>
        <path d="M-68 -14.5 C-46 -21.6 -16 -22.2 8 -21.5" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity=".58"/>
        <ellipse cx="0" cy="-10.2" rx="47.5" ry="7.2" fill="#4c3528" opacity=".22"/>
        <ellipse cx="3" cy="-10.5" rx="38" ry="5.2" fill="#3a261c" opacity=".13"/>

        <!-- bottom macaron: pistachio, widest -->
        ${mac(0, -10.5, 92, '#a8be95', '#e2edd6', '#8ea980', '#6e8c65', '#f7f0dd')}

        <!-- contact shadow cast onto the bottom crown -->
        <ellipse cx="0" cy="-50.9" rx="29.5" ry="4.3" fill="#422e22" opacity=".24"/>
        <ellipse cx="1" cy="-51.4" rx="18.5" ry="2.5" fill="#3b271d" opacity=".16"/>

        <!-- middle macaron: the item's point colour, medium width -->
        ${mac(-2.5, -50.5, 81, a, '#fff0e8', a, '#603b33', '#fff3e5')}

        <!-- contact shadow cast onto the middle crown -->
        <ellipse cx="-2" cy="-90.9" rx="25.5" ry="3.9" fill="#422e22" opacity=".24"/>
        <ellipse cx="-1.2" cy="-91.2" rx="15.5" ry="2.2" fill="#3b271d" opacity=".16"/>

        <!-- top macaron: lemon, smallest, gently offset for a natural stack -->
        ${mac(3.5, -90.5, 68, '#efd07b', '#fff0bc', '#e4bd66', '#b08b4f', '#fff5d4')}

        <!-- pistachio crumbs and a small mint sprig resting on the plate -->
        <g>
          <path d="M48 -11.8 C54 -16.4 64 -15.7 70 -11.6 C64 -7.7 55 -8.2 48 -11.8 Z" fill="#56845a"/>
          <path d="M51 -11.6 C56 -9.1 62 -8.5 67 -9.8 C62 -12.1 57 -13.2 51 -11.6 Z" fill="#709969"/>
          <path d="M52.5 -11.8 C57 -12.8 61 -12.4 65.3 -11.4 M53.5 -11.4 C57 -10.2 60 -9.5 63.5 -9.4" fill="none" stroke="#a7c99d" stroke-width=".9" stroke-linecap="round" opacity=".78"/>
        </g>
        <g fill="#9ab788">
          <ellipse cx="-63" cy="-10.2" rx="3.1" ry="1.6" transform="rotate(-22 -63 -10.2)"/>
          <circle cx="-56" cy="-12.8" r="1.45"/><circle cx="-69" cy="-13.2" r="1.25"/>
        </g>
        <g fill="#577e57">
          <ellipse cx="-64" cy="-10.2" rx="1.25" ry=".55" transform="rotate(-22 -64 -10.2)" opacity=".55"/>
          <circle cx="-56.6" cy="-13.1" r=".55" opacity=".45"/>
        </g>
        <g fill="#fffaf0" opacity=".9">
          <circle cx="55" cy="-7" r="1"/><circle cx="-73" cy="-9" r=".8"/><circle cx="71" cy="-13.1" r=".75"/>
        </g>
      `, 78);
    },

    jamjar(bay, item) {
      const a = esc(item.accent || '#c44d47');
      return wrap(bay, 166, 168, `
        <!-- 유리병 & 잼 내용물 -->
        <rect x="-46" y="-114" width="92" height="114" rx="18" fill="#e6f2f5" fill-opacity=".24" stroke="#fff7e8" stroke-opacity=".45" stroke-width="2"/>
        <rect x="-41" y="-102" width="82" height="96" rx="14" fill="${a}"/>
        <path d="M-32 -92 V-18" stroke="#fff" stroke-opacity=".22" stroke-width="4" stroke-linecap="round"/>
        <!-- 수제 잼 라벨 -->
        <rect x="-32" y="-76" width="64" height="42" rx="5" fill="#faf2e2"/>
        <circle cx="0" cy="-62" r="6" fill="${a}" opacity=".88"/>
        <path d="M-2 -68 L0 -71 L2 -68" fill="none" stroke="#4f7a56" stroke-width="2"/>
        <path d="M-16 -46 H16" stroke="#6c5e50" stroke-width="2.4" stroke-linecap="round"/>
        <!-- 리넨 주름 천 뚜껑 & 마끈 리본 -->
        <path d="M-40 -116 Q-38 -134 0 -134 Q38 -134 40 -116 L48 -104 Q32 -98 16 -104 Q0 -98 -16 -104 Q-32 -98 -48 -104 Z" fill="#f3e6cf"/>
        <path d="M-40 -112 H40" stroke="#b85a44" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M-4 -112 L-14 -100 M4 -112 L14 -100" stroke="#b85a44" stroke-width="2.4" stroke-linecap="round"/>`, 58);
    },

    thermos(bay, item) {
      const a = esc(item.accent || '#4f6d63');
      return wrap(bay, 152, 190, `
        <!-- 둥근 숄더 스테인리스 보온병 -->
        <path d="M-34 -132 C-34 -148 -20 -154 -20 -154 H20 C20 -154 34 -148 34 -132 V-10 Q34 0 22 0 H-22 Q-34 0 -34 -10 Z" fill="${a}"/>
        <!-- 컵 겸용 스테인리스 뚜껑 -->
        <rect x="-24" y="-176" width="48" height="26" rx="7" fill="#dfd8cb"/>
        <rect x="-24" y="-154" width="48" height="5" fill="url(#brass)"/>
        <!-- 하이라이트 & 빈티지 가죽 패치 -->
        <path d="M-22 -128 V-12" stroke="#fff8eb" stroke-opacity=".22" stroke-width="5" stroke-linecap="round"/>
        <rect x="-20" y="-92" width="40" height="44" rx="5" fill="#7c563a" opacity=".88"/>
        <rect x="-15" y="-87" width="30" height="34" rx="3" fill="none" stroke="#f5dfa8" stroke-opacity=".5" stroke-width="1.4"/>
        <circle cx="0" cy="-70" r="5" fill="#f5dfa8" opacity=".78"/>`, 48);
    },

    coffeetin(bay, item) {
      const a = esc(item.accent || '#354957');
      return wrap(bay, 170, 178, `
        <!-- 원통형 캐니스터 바디 + 입체 음영 -->
        <rect x="-48" y="-136" width="96" height="136" rx="10" fill="${a}"/>
        <rect x="-38" y="-132" width="14" height="128" rx="4" fill="#fff8eb" opacity=".12"/>
        <rect x="30" y="-132" width="14" height="128" rx="4" fill="#0d141a" opacity=".2"/>
        <!-- 원목 밀폐 뚜껑 & 황동 클립 버클 -->
        <rect x="-52" y="-148" width="104" height="16" rx="5" fill="#735139"/>
        <path d="M-50 -144 H50" stroke="#fff4df" stroke-opacity=".22" stroke-width="1.5"/>
        <rect x="-10" y="-142" width="20" height="22" rx="4" fill="none" stroke="url(#brass)" stroke-width="3.2"/>
        <!-- 로스터리 크림 라벨 & 커피콩 -->
        <rect x="-36" y="-96" width="72" height="58" rx="4" fill="#f5ebda"/>
        <ellipse cx="0" cy="-72" rx="11" ry="15" transform="rotate(-18 0 -72)" fill="#5c3a26"/>
        <path d="M-4 -84 Q2 -72 -2 -60" fill="none" stroke="#f5ebda" stroke-width="2.2"/>
        <path d="M-20 -48 H20" stroke="#7d6b58" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`, 58);
    },

    /* ── 5. 음악 · 취미 (11종) ─────────────────────────────────────────── */
    turntable(bay, item) {
      const a = esc(item.accent || '#cf6a52');
      return wrap(bay, 226, 162, `
        <g class="lp-turntable">
          <!-- 재생 중 은은하게 떠오르는 음표 -->
          <g class="lp-notes" pointer-events="none">
            <text class="lp-note lp-note-1" x="-28" y="-114" font-size="16" fill="#fbe4b8">♪</text>
            <text class="lp-note lp-note-2" x="8" y="-120" font-size="14" fill="#f3cb84">♫</text>
          </g>
          <!-- 받침 발 -->
          <rect x="-82" y="-8" width="22" height="8" rx="3" fill="#161b22"/>
          <rect x="60" y="-8" width="22" height="8" rx="3" fill="#161b22"/>
          <!-- 원목 상판 데크 (2.5D 원근) -->
          <path d="M-96 -42 L-82 -108 Q-80 -114 -72 -114 H72 Q80 -114 82 -108 L96 -42 Z" fill="#7c5a40"/>
          <path d="M-72 -113 H72" stroke="#fff4df" stroke-opacity=".22" stroke-width="1.2"/>
          <path d="M-86 -46 L-75 -103 Q-73 -107 -67 -107 H67 Q73 -107 75 -103 L86 -46 Z" fill="#1f2731"/>
          <!-- 원목 전면 페이스플레이트 -->
          <rect x="-98" y="-44" width="196" height="38" rx="7" fill="url(#shelfFrame)"/>
          <path d="M-91 -43 H91" stroke="#fff4df" stroke-opacity=".22" stroke-width="1.3"/>
          <circle class="lp-led" cx="-76" cy="-25" r="3.6" fill="#3a4552"/>
          <circle cx="-56" cy="-25" r="5.5" fill="#202832" stroke="url(#brass)" stroke-width="1.4"/>
          <path d="M44 -28 H82 M44 -22 H82" stroke="#221711" stroke-opacity=".42" stroke-width="2.2" stroke-linecap="round"/>
          <!-- 플래터 받침 & 회전 LP판 -->
          <ellipse cx="-16" cy="-74" rx="60" ry="27.5" fill="#0d1117"/>
          <ellipse cx="-16" cy="-77" rx="59" ry="26.5" fill="#2c3542"/>
          <g transform="translate(-16 -77) scale(1 0.44)">
            <g class="lp-disc">
              <circle r="56" fill="#13171e"/>
              <circle r="50" fill="none" stroke="#fff" stroke-opacity=".075" stroke-width="1.3"/>
              <circle r="42" fill="none" stroke="#fff" stroke-opacity=".06" stroke-width="1.1"/>
              <circle r="34" fill="none" stroke="#fff" stroke-opacity=".06" stroke-width="1.1"/>
              <circle r="27" fill="none" stroke="#fff" stroke-opacity=".05" stroke-width="1"/>
              <path d="M-44 -14 A46 46 0 0 1 -14 -44" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2.4" stroke-linecap="round"/>
              <path d="M44 14 A46 46 0 0 1 14 44" fill="none" stroke="#fff" stroke-opacity=".11" stroke-width="2" stroke-linecap="round"/>
              <circle r="20" fill="${a}"/>
              <path d="M-16 0 A16 16 0 0 1 16 0 Z" fill="#fff4df" opacity=".3"/>
              <rect x="-10" y="-10.5" width="20" height="3.2" rx="1.6" fill="#faf0dd" opacity=".92"/>
              <rect x="-6" y="7" width="12" height="2.6" rx="1.3" fill="#231914" opacity=".48"/>
              <circle cx="0" cy="-14.5" r="2.2" fill="#faf0dd" opacity=".88"/>
            </g>
            <path d="M-46 -20 A50 50 0 0 1 -16 -48 L-8 -22 A24 24 0 0 0 -22 -10 Z" fill="#ffffff" opacity=".07" pointer-events="none"/>
            <circle r="4.8" fill="#e5d7be"/>
            <circle r="1.8" fill="#5e4933"/>
          </g>
          <!-- 톤암 받침대 (정지 시 침 거치 위치) -->
          <rect x="54" y="-61" width="7" height="9" rx="2.2" fill="#323d4a"/>
          <path d="M53 -61 H62" stroke="url(#brass)" stroke-width="2.2" stroke-linecap="round"/>
          <!-- 톤암 피벗 베이스 -->
          <ellipse cx="58" cy="-93" rx="13" ry="6.5" fill="#12171e"/>
          <ellipse cx="58" cy="-95" rx="11" ry="5.5" fill="url(#brass)"/>
          <!-- 움직이는 톤암 & 바늘(침) -->
          <g transform="translate(58 -95)">
            <g class="lp-arm-shadow" pointer-events="none">
              <path d="M0 4 L-4 28 L-14 43" fill="none" stroke="#05080c" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
            </g>
            <g class="lp-arm">
              <path d="M2 -10 L0 0" stroke="url(#brass)" stroke-width="4.5" stroke-linecap="round"/>
              <circle cx="2" cy="-10" r="4.5" fill="#323b46" stroke="url(#brass)" stroke-width="1.2"/>
              <circle cx="0" cy="0" r="6" fill="#2c3440" stroke="url(#brass)" stroke-width="1.8"/>
              <circle cx="0" cy="0" r="2.2" fill="#f2deb2"/>
              <path d="M0 2 L-4 25 L-13 38" fill="none" stroke="url(#brass)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
              <g transform="translate(-14 39) rotate(32)">
                <rect x="-4.5" y="-4" width="9" height="12" rx="2" fill="#262f3b" stroke="#e5c88e" stroke-width="1"/>
                <path d="M0 8 L0 12.5" stroke="#fff3d6" stroke-width="1.6" stroke-linecap="round"/>
              </g>
            </g>
          </g>
        </g>`, 92);
    },

    guitar(bay, item) {
      const a = esc(item.accent || '#c9884c');
      return wrap(bay, 186, 198, `
        <!-- 원목 A-프레임 기타 스탠드 (바닥 밀착) -->
        <path d="M-44 0 L-16 -86 H16 L44 0 M-34 -18 H34" fill="none" stroke="#4f3524" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <g transform="translate(0 -8) rotate(8 0 -88)">
          <!-- 헤드스톡 & 튜닝 페그 6개 -->
          <rect x="-11" y="-184" width="22" height="26" rx="4" fill="#3a2518"/>
          <g fill="url(#brass)">
            <circle cx="-14" cy="-178" r="2.6"/><circle cx="-14" cy="-170" r="2.6"/><circle cx="-14" cy="-162" r="2.6"/>
            <circle cx="14" cy="-178" r="2.6"/><circle cx="14" cy="-170" r="2.6"/><circle cx="14" cy="-162" r="2.6"/>
          </g>
          <!-- 지판(프렛보드) & 프렛선 -->
          <rect x="-7.5" y="-160" width="15" height="84" rx="2" fill="#4a3020"/>
          <path d="M-7 -148 H7 M-7 -136 H7 M-7 -124 H7 M-7 -112 H7 M-7 -100 H7" stroke="#d9cbb3" stroke-opacity=".45" stroke-width="1.2"/>
          <!-- 드레드넛 어쿠스틱 바디 (선버스트 2중 테두리 + 톨토이즈 픽가드) -->
          <path d="M-24 -94 C-38 -88 -42 -66 -30 -52 C-48 -38 -48 -6 -24 4 C-10 10 10 10 24 4 C48 -6 48 -38 30 -52 C42 -66 38 -88 24 -94 C14 -98 -14 -98 -24 -94 Z" fill="#8f4d26"/>
          <path d="M-21 -90 C-34 -85 -37 -65 -26 -52 C-42 -38 -42 -10 -21 0 C-8 6 8 6 21 0 C42 -10 42 -38 26 -52 C37 -65 34 -85 21 -90 C12 -93 -12 -93 -21 -90 Z" fill="${a}"/>
          <!-- 픽가드 & 로제트 & 사운드홀 -->
          <path d="M12 -74 C28 -68 30 -44 16 -38 C12 -46 10 -60 12 -74 Z" fill="#542818" opacity=".88"/>
          <circle cx="0" cy="-60" r="15.5" fill="none" stroke="#f5e3c4" stroke-opacity=".75" stroke-width="2.2"/>
          <circle cx="0" cy="-60" r="12.5" fill="#23160e"/>
          <!-- 로즈우드 브릿지 & 새들 & 6현 -->
          <rect x="-18" y="-30" width="36" height="9" rx="2.5" fill="#3a2315"/>
          <rect x="-13" y="-27" width="26" height="2.4" rx="1" fill="#faf2e2"/>
          <path d="M-5 -162 V-26 M-3 -162 V-26 M-1 -162 V-26 M1 -162 V-26 M3 -162 V-26 M5 -162 V-26" stroke="#fff7e4" stroke-opacity=".52" stroke-width=".85"/>
        </g>
        <!-- 스탠드 앞쪽 패드 거치대 -->
        <rect x="-40" y="-14" width="14" height="8" rx="3.5" fill="#232c36"/>
        <rect x="26" y="-14" width="14" height="8" rx="3.5" fill="#232c36"/>`, 66);
    },

    cassette(bay, item) {
      const a = esc(item.accent || '#d68256');
      return wrap(bay, 206, 134, `
        <!-- 반투명 아크릴 케이스 뒷면 -->
        <rect x="-90" y="-114" width="180" height="114" rx="10" fill="#d9eef5" fill-opacity=".14" stroke="#fff7e8" stroke-opacity=".28" stroke-width="1.6"/>
        <!-- 바닥에 단단히 서 있는 카세트 테이프 -->
        <rect x="-84" y="-108" width="168" height="108" rx="8" fill="#262f3b"/>
        <rect x="-72" y="-96" width="144" height="62" rx="5" fill="#f5ebda"/>
        <rect x="-72" y="-96" width="144" height="18" rx="4" fill="${a}"/>
        <rect x="-46" y="-68" width="92" height="24" rx="12" fill="#262f3b"/>
        <circle cx="-26" cy="-56" r="9" fill="#f5ebda"/><circle cx="26" cy="-56" r="9" fill="#f5ebda"/>
        <circle cx="-26" cy="-56" r="3.5" fill="#262f3b"/><circle cx="26" cy="-56" r="3.5" fill="#262f3b"/>
        <path d="M-52 0 L-44 -20 H44 L52 0 Z" fill="#1c242e"/>`, 84);
    },

    headphones(bay, item) {
      const a = esc(item.accent || '#3a4c5e');
      return wrap(bay, 188, 186, `
        <!-- 원목 베이스 + 황동 거치대 기둥 -->
        <rect x="-42" y="-10" width="84" height="10" rx="5" fill="#6b4b35"/>
        <rect x="-4" y="-146" width="8" height="136" fill="url(#brass)"/>
        <path d="M-16 -144 Q0 -150 16 -144" fill="none" stroke="url(#brass)" stroke-width="6" stroke-linecap="round"/>
        <!-- 쿠션 헤드밴드 아치 -->
        <path d="M-54 -84 A54 60 0 0 1 54 -84" fill="none" stroke="${a}" stroke-width="14" stroke-linecap="round"/>
        <path d="M-36 -132 A44 44 0 0 1 36 -132" fill="none" stroke="#d9ccb8" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>
        <!-- 푹신한 타원형 이어컵 & 메모리폼 패드 -->
        <ellipse cx="-54" cy="-70" rx="16" ry="28" fill="${a}" stroke="#fff4df" stroke-opacity=".18" stroke-width="1.2"/>
        <ellipse cx="54" cy="-70" rx="16" ry="28" fill="${a}" stroke="#fff4df" stroke-opacity=".18" stroke-width="1.2"/>
        <rect x="-44" y="-92" width="10" height="44" rx="5" fill="#d9ccb8"/>
        <rect x="34" y="-92" width="10" height="44" rx="5" fill="#d9ccb8"/>`, 66);
    },

    metronome(bay, item) {
      const a = esc(item.accent || '#8c5a38');
      return wrap(bay, 168, 188, `
        <!-- 우측 황동 태엽 감기 키 -->
        <path d="M40 -42 H56 M56 -50 V-34" stroke="url(#brass)" stroke-width="4" stroke-linecap="round"/>
        <!-- 마호가니 피라미드 본체 (좌/우 2면 입체 음영) -->
        <path d="M-54 0 L-26 -166 Q0 -174 26 -166 L54 0 Z" fill="${a}" stroke="#fff4df" stroke-opacity=".16" stroke-width="1.2"/>
        <path d="M0 -170 L26 -166 L54 0 H0 Z" fill="#291408" opacity=".18"/>
        <!-- 상단 & 하단 단차 베이스 -->
        <rect x="-58" y="-16" width="116" height="16" rx="4" fill="#5c3822"/>
        <rect x="-54" y="-18" width="108" height="3" rx="1.5" fill="url(#brass)"/>
        <!-- 안쪽 오목 패널 & 아이보리 템포 눈금판 -->
        <path d="M-30 -24 L-16 -148 H16 L30 -24 Z" fill="#232c36"/>
        <path d="M-12 -32 L-8 -142 H8 L12 -32 Z" fill="#f3e9d6"/>
        <g stroke="#5c4f42" stroke-width="1.5" stroke-linecap="round">
          <path d="M-7 -132 H7 M-7 -120 H7 M-7 -108 H7 M-7 -96 H7 M-7 -84 H7 M-7 -72 H7 M-7 -60 H7"/>
        </g>
        <!-- 은색 진자 막대 & 슬라이딩 황동 추 -->
        <path d="M0 -34 L30 -142" stroke="#e5ebf0" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M12 -106 L28 -101 L23 -86 L7 -91 Z" fill="url(#brass)" stroke="#5e4322" stroke-width="1"/>
        <circle cx="0" cy="-34" r="5" fill="url(#brass)"/>`, 62);
    },

    palette(bay, item) {
      const a = esc(item.accent || '#cf6a52');
      return wrap(bay, 208, 168, `
        <!-- 미니 원목 탁상 이젤 (바닥 밀착) -->
        <path d="M-44 0 L-16 -142 M44 0 L16 -142 M0 -142 L26 0" stroke="#5e402c" stroke-width="6.5" stroke-linecap="round"/>
        <!-- 우드 팔레트 (이젤 받침대 위에 안정 거치) -->
        <g transform="translate(-4 -8) rotate(-4)">
          <path d="M-76 -58 C-80 -114 -18 -140 36 -132 C82 -124 94 -82 70 -52 C56 -34 28 -50 20 -32 C12 -14 -20 -4 -52 -20 C-70 -30 -74 -42 -76 -58 Z" fill="#dfb988"/>
          <circle cx="-44" cy="-38" r="11" fill="#3a291e"/>
          <circle cx="-40" cy="-90" r="10" fill="${a}"/>
          <circle cx="-10" cy="-108" r="10" fill="#ebb44c"/>
          <circle cx="26" cy="-106" r="10" fill="#5d9474"/>
          <circle cx="52" cy="-86" r="10" fill="#4f7aa3"/>
          <circle cx="48" cy="-60" r="9" fill="#9474b0"/>
        </g>
        <!-- 이젤 받침 턱 -->
        <rect x="-66" y="-14" width="124" height="8" rx="3" fill="#7c563a"/>
        <!-- 오른쪽 바닥에 닿아 기대어 둔 붓 -->
        <g transform="translate(76 0) rotate(-14)">
          <rect x="-3" y="-118" width="6" height="118" rx="2.5" fill="#4f3524"/>
          <rect x="-3.6" y="-128" width="7.2" height="14" rx="1.5" fill="url(#brass)"/>
          <path d="M-3.5 -128 C-5 -140 -2 -148 0 -152 C2 -148 5 -140 3.5 -128 Z" fill="${a}"/>
        </g>`, 82);
    },

    yarn(bay, item) {
      const a = esc(item.accent || '#c96f5d');
      return wrap(bay, 198, 152, `
        <!-- 바닥에 풀려 나온 실 가닥 -->
        <path d="M-46 -4 C-68 -2 -76 -16 -88 -8 C-94 -4 -84 0 -70 -1" fill="none" stroke="${a}" stroke-width="4.5" stroke-linecap="round"/>
        <!-- 실뭉치를 관통해 바닥 쪽까지 내려온 뜨개바늘 2개 -->
        <path d="M-64 -130 L42 -4 M64 -130 L-42 -4" stroke="#d9bc8c" stroke-width="5.8" stroke-linecap="round"/>
        <circle cx="-64" cy="-130" r="7" fill="#6b4b35"/><circle cx="64" cy="-130" r="7" fill="#6b4b35"/>
        <!-- 바닥에 안정적으로 안착한 통통한 실타래 -->
        <ellipse cx="0" cy="-52" rx="58" ry="52" fill="${a}"/>
        <path d="M-46 -78 Q0 -48 46 -78 M-54 -52 Q0 -24 54 -52 M-42 -24 Q0 -2 42 -24 M-20 -100 Q10 -52 -20 -4" fill="none" stroke="#fff4e0" stroke-opacity=".28" stroke-width="4" stroke-linecap="round"/>`, 72);
    },

    chess(bay, item) {
      const a = esc(item.accent || '#efe6d6');
      const P = (u, v) => [-76 + 20 * v + (152 - 40 * v) * u, -31 - 59 * v];
      let squares = '';
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const q = [[c / 4, r / 4], [(c + 1) / 4, r / 4], [(c + 1) / 4, (r + 1) / 4], [c / 4, (r + 1) / 4]].map(p => P(p[0], p[1]).map(n => n.toFixed(2)).join(' '));
          const dark = (r + c) % 2 === 1;
          squares += `<path d="M${q[0]} L${q[1]} L${q[2]} L${q[3]} Z" fill="${dark ? '#5c4030' : '#efdfc5'}"/>`;
          squares += dark
            ? `<path d="M${q[0]} L${q[1]}" stroke="#8d6a50" stroke-opacity=".5" stroke-width=".9"/><path d="M${q[1]} L${q[2]}" stroke="#281810" stroke-opacity=".35" stroke-width=".9"/>`
            : `<path d="M${q[3]} L${q[2]}" stroke="#fff9ee" stroke-opacity=".75" stroke-width=".9"/><path d="M${q[0]} L${q[1]}" stroke="#b79c7c" stroke-opacity=".55" stroke-width=".8"/>`;
        }
      }
      return wrap(bay, 196, 164, `
        <!-- 체스판 접지 그림자 -->
        <ellipse cx="0" cy="-1.5" rx="90" ry="4.2" fill="#0b0502" opacity=".45"/>
        <ellipse cx="0" cy="-3.5" rx="92" ry="3.6" fill="#0b0502" opacity=".32"/>
        <!-- 판 두께: 오른쪽 측면 + 앞면 -->
        <path d="M92 -22 L67 -100 L67 -85 L92 -7 Z" fill="#3a2415"/>
        <path d="M92 -22 L67 -100 L67 -96.5 L92 -18.5 Z" fill="#a87a4a" opacity=".55"/>
        <path d="M-92 -22 H92 V-8 Q92 -5 89 -5 H-89 Q-92 -5 -92 -8 Z" fill="#4a2e1c"/>
        <rect x="-89" y="-19" width="178" height="4.2" rx="2.1" fill="#8f6640" opacity=".85"/>
        <rect x="-86" y="-12.4" width="172" height="1.5" rx=".75" fill="#cda064" opacity=".6"/>
        <rect x="-86" y="-8.6" width="172" height="1.4" rx=".7" fill="#1b0e07" opacity=".5"/>
        <!-- 상판 프레임 -->
        <path d="M-92 -22 L92 -22 L67 -100 L-67 -100 Z" fill="#8a5f3a"/>
        <path d="M-92 -22 L67 -100" stroke="#b98a56" stroke-width="1.2" opacity=".45"/>
        <path d="M-92 -22 L92 -22" stroke="#d1a56a" stroke-width="1.5" opacity=".65"/>
        <path d="M-92 -22 L-67 -100" stroke="#d9ae74" stroke-width="1.8" opacity=".65"/>
        <!-- 내부 홈 -->
        <path d="M-80 -28.5 L80 -28.5 L58 -93 L-58 -93 Z" fill="#2c1b10"/>
        ${squares}
        <!-- 원근 명암 + 프레임 인레이 -->
        <path d="M-76 -31 L76 -31 L56 -90 L-56 -90 Z" fill="#1c0f07" opacity=".1"/>
        <path d="M-84 -25.8 L84 -25.8 L60.6 -96.8 L-60.6 -96.8 Z" fill="none" stroke="#d9ad70" stroke-opacity=".5" stroke-width="1"/>
        <g fill="#e3c087" opacity=".85">
          <circle cx="-86" cy="-26.4" r="1.7"/><circle cx="86" cy="-26.4" r="1.7"/>
          <circle cx="-63" cy="-95.6" r="1.5"/><circle cx="63" cy="-95.6" r="1.5"/>
        </g>
        <!-- 화이트 킹 (스타운턴) -->
        <g transform="translate(-17 -52)">
          <ellipse cx="3" cy="1" rx="25" ry="6.6" fill="#180b05" opacity=".5"/>
          <ellipse cx="1" cy="0" rx="20" ry="4.4" fill="#0b0502" opacity=".4"/>
          <!-- 밑단 -->
          <path d="M-21 -10.5 A21 5.2 0 0 0 21 -10.5 L21 -5.6 A21 5.2 0 0 1 -21 -5.6 Z" fill="${a}"/>
          <path d="M-21 -10.5 A21 5.2 0 0 0 21 -10.5 L21 -5.6 A21 5.2 0 0 1 -21 -5.6 Z" fill="#3b2916" opacity=".3"/>
          <ellipse cx="0" cy="-10.5" rx="21" ry="5.2" fill="${a}"/>
          <ellipse cx="0" cy="-10.5" rx="21" ry="5.2" fill="#fff" opacity=".2"/>
          <path d="M-17.5 -10.8 A18.6 4.4 0 0 0 0 -6.1" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="1.25" stroke-linecap="round"/>
          <!-- 2단 토러스 -->
          <path d="M-18.5 -14.2 A18.5 4.4 0 0 0 18.5 -14.2 L18.5 -11.7 A18.5 4.4 0 0 1 -18.5 -11.7 Z" fill="${a}"/>
          <path d="M-18.5 -14.2 A18.5 4.4 0 0 0 18.5 -14.2 L18.5 -11.7 A18.5 4.4 0 0 1 -18.5 -11.7 Z" fill="#3b2916" opacity=".2"/>
          <ellipse cx="0" cy="-14.2" rx="18.5" ry="4.4" fill="${a}"/>
          <ellipse cx="0" cy="-14.2" rx="18.5" ry="4.4" fill="#fff" opacity=".14"/>
          <!-- 몸통 코브 -->
          <path d="M-15 -17.5 C-14.2 -22 -9.5 -23 -8.6 -29 C-8 -33.5 -9.5 -36.5 -10 -39.5 H10 C9.5 -36.5 8 -33.5 8.6 -29 C9.5 -23 14.2 -22 15 -17.5 Z" fill="${a}"/>
          <path d="M3 -17.5 C3.6 -21 7 -23 7.2 -29 C7.3 -33.5 6.6 -36.5 7.4 -39.5 H10 C9.5 -36.5 8 -33.5 8.6 -29 C9.5 -23 14.2 -22 15 -17.5 Z" fill="#3b2916" opacity=".28"/>
          <path d="M-11.4 -21 C-9.4 -23.6 -6.4 -25.4 -6.2 -30" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.2" stroke-linecap="round"/>
          <!-- 넥 링 -->
          <path d="M-12 -42.4 A12 2.8 0 0 0 12 -42.4 L12 -39.8 A12 2.8 0 0 1 -12 -39.8 Z" fill="${a}"/>
          <path d="M-12 -42.4 A12 2.8 0 0 0 12 -42.4 L12 -39.8 A12 2.8 0 0 1 -12 -39.8 Z" fill="#3b2916" opacity=".24"/>
          <ellipse cx="0" cy="-42.4" rx="12" ry="2.9" fill="${a}"/>
          <ellipse cx="0" cy="-42.4" rx="12" ry="2.9" fill="#fff" opacity=".2"/>
          <!-- 목 -->
          <path d="M-6.5 -42 C-6.5 -46 -4.6 -48 -4.6 -51 C-4.6 -54 -5.8 -56 -6.2 -58 H6.2 C5.8 -56 4.6 -54 4.6 -51 C4.6 -48 6.5 -46 6.5 -42 Z" fill="${a}"/>
          <path d="M1.6 -42 C2.4 -46 2 -51 2.2 -57.5 H6.2 C5.8 -56 4.6 -54 4.6 -51 C4.6 -48 6.5 -46 6.5 -42 Z" fill="#3b2916" opacity=".28"/>
          <path d="M-4.2 -44.5 C-4.3 -47 -3 -49 -3 -51" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.1" stroke-linecap="round"/>
          <!-- 크라운 밴드 -->
          <rect x="-9.6" y="-55.2" width="19.2" height="4.6" rx="2.3" fill="${a}"/>
          <rect x="-9.6" y="-51.8" width="19.2" height="1.4" rx=".7" fill="#3b2916" opacity=".26"/>
          <rect x="-7.8" y="-54.7" width="9" height="1.15" rx=".58" fill="#fff" opacity=".55"/>
          <ellipse cx="0" cy="-55.2" rx="9.6" ry="2.4" fill="${a}"/>
          <!-- 돔 크라운 -->
          <path d="M-10 -55 C-15.5 -60 -15.5 -68.5 -11 -73 C-6.4 -77.7 6.4 -77.7 11 -73 C15.5 -68.5 15.5 -60 10 -55 Z" fill="${a}"/>
          <path d="M2 -55 C6 -60 7.2 -68 4.6 -75.6 C9.8 -73.5 14 -68.5 14 -63 C14 -60 12.6 -57 10 -55 Z" fill="#3b2916" opacity=".27"/>
          <path d="M-8.2 -58 C-12 -62 -12 -67.5 -9 -71.6" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.2" stroke-linecap="round"/>
          <!-- 크라운 플레어 -->
          <path d="M-11.5 -68 C-14.5 -70.5 -17.2 -73.8 -18.6 -77.8 C-13 -76.4 -7 -79 0 -80 C7 -79 13 -76.4 18.6 -77.8 C17.2 -73.8 14.5 -70.5 11.5 -68 C5.5 -70.8 -5.5 -70.8 -11.5 -68 Z" fill="${a}" stroke="#8a7458" stroke-opacity=".38" stroke-width=".8"/>
          <path d="M3 -69.8 C8 -72.8 12.5 -75 18.6 -77.8 C17.2 -73.8 14.5 -70.5 11.5 -68 C9.4 -69.2 6 -69.7 3 -69.8 Z" fill="#3b2916" opacity=".22"/>
          <ellipse cx="0" cy="-79.9" rx="11.3" ry="2.9" fill="${a}"/>
          <ellipse cx="0" cy="-79.9" rx="11.3" ry="2.9" fill="#fff" opacity=".28"/>
          <!-- 십자가 -->
          <rect x="-2.5" y="-99.5" width="5.2" height="21" rx="1.9" fill="${a}" stroke="#8a7458" stroke-opacity=".3" stroke-width=".7"/>
          <rect x=".4" y="-99" width="2.2" height="20" rx="1.1" fill="#3b2916" opacity=".2"/>
          <rect x="-2" y="-98" width="1.3" height="16" rx=".65" fill="#fff" opacity=".72"/>
          <rect x="-8.5" y="-96" width="17" height="5.2" rx="1.9" fill="${a}" stroke="#8a7458" stroke-opacity=".3" stroke-width=".7"/>
          <rect x="1.2" y="-95.6" width="6.4" height="4.4" rx="1.5" fill="#3b2916" opacity=".2"/>
          <rect x="-7.2" y="-95.4" width="12" height="1.3" rx=".65" fill="#fff" opacity=".7"/>
        </g>
        <!-- 다크 슬레이트 폰 -->
        <g transform="translate(16 -67.5)">
          <ellipse cx="2" cy="1" rx="18" ry="4.8" fill="#0b0502" opacity=".5"/>
          <ellipse cx="1" cy="0" rx="14" ry="3.4" fill="#0b0502" opacity=".4"/>
          <!-- 밑단 -->
          <path d="M-15 -6.4 A15 3.9 0 0 0 15 -6.4 L15 -2.4 A15 3.9 0 0 1 -15 -2.4 Z" fill="#2a3e53"/>
          <ellipse cx="0" cy="-6.4" rx="15" ry="3.9" fill="#3f556c"/>
          <path d="M-12.8 -7.2 A14.4 3.4 0 0 1 -2 -9.7" fill="none" stroke="#b6cfe3" stroke-opacity=".5" stroke-width="1.15" stroke-linecap="round"/>
          <path d="M-12.6 -9.6 A12.6 3.3 0 0 0 12.6 -9.6 L12.6 -7.6 A12.6 3.3 0 0 1 -12.6 -7.6 Z" fill="#2a3e53"/>
          <ellipse cx="0" cy="-9.6" rx="12.6" ry="3.3" fill="#4b6279"/>
          <!-- 몸통 -->
          <path d="M-11.4 -10 C-10.5 -14 -6.2 -15.5 -5.6 -20 C-5.2 -24 -6 -26.5 -6.8 -29.5 H6.8 C6 -26.5 5.2 -24 5.6 -20 C6.2 -15.5 10.5 -14 11.4 -10 Z" fill="#3a5069"/>
          <path d="M2 -10 C2.6 -13 4.5 -15.6 4.4 -20 C4.2 -24 4.8 -26.5 5.2 -29.5 H6.8 C6 -26.5 5.2 -24 5.6 -20 C6.2 -15.5 10.5 -14 11.4 -10 Z" fill="#06111d" opacity=".38"/>
          <path d="M-8.4 -13.3 C-6.8 -15.5 -4.2 -16.6 -4 -20.5" fill="none" stroke="#b7d4ea" stroke-opacity=".5" stroke-width="1.8" stroke-linecap="round"/>
          <!-- 넥 링 -->
          <rect x="-8.8" y="-32" width="17.6" height="3.8" rx="1.9" fill="#4c6379"/>
          <rect x="-8.8" y="-29.3" width="17.6" height="1.1" rx=".55" fill="#06111d" opacity=".4"/>
          <rect x="-7" y="-31.6" width="7.6" height="1.1" rx=".55" fill="#cfe5f6" opacity=".55"/>
          <!-- 목 -->
          <path d="M-4.8 -32 C-4.8 -35 -3.2 -36 -3.2 -38.5 H3.2 C3.2 -36 4.8 -35 4.8 -32 Z" fill="#3a5069"/>
          <path d="M1.2 -32 C1.5 -35 1.4 -36.5 1.4 -38.5 H3.2 C3.2 -36 4.8 -35 4.8 -32 Z" fill="#06111d" opacity=".35"/>
          <!-- 머리 -->
          <circle cx="0" cy="-46.2" r="9.6" fill="#40576e"/>
          <path d="M4 -54.8 A9.6 9.6 0 0 1 9.6 -44 A9.2 9.2 0 0 0 4 -54.8 Z" fill="#06111d" opacity=".4"/>
          <ellipse cx="-3.4" cy="-49.4" rx="3.2" ry="2.2" fill="#d8ecfa" opacity=".4"/>
          <circle cx="0" cy="-46.2" r="9.6" fill="none" stroke="#b7d4ea" stroke-opacity=".24" stroke-width=".8"/>
        </g>`, 90);
    },

    dice(bay, item) {
      const a = esc(item.accent || '#c95c48');
      const PIPS = { 1: [[.5, .5]], 2: [[.24, .24], [.76, .76]], 3: [[.24, .24], [.5, .5], [.76, .76]], 4: [[.24, .24], [.76, .24], [.24, .76], [.76, .76]], 5: [[.24, .24], [.76, .24], [.5, .5], [.24, .76], [.76, .76]], 6: [[.26, .21], [.26, .5], [.26, .79], [.74, .21], [.74, .5], [.74, .79]] };
      const pips = (n, s, r, ink, rim, glint) => PIPS[n].map(p => {
        const x = (p[0] * s).toFixed(2), y = (p[1] * s).toFixed(2);
        return `<circle cx="${x}" cy="${y}" r="${(r + .95).toFixed(2)}" fill="${rim}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${ink}"/><ellipse cx="${(p[0] * s - r * .24).toFixed(2)}" cy="${(p[1] * s + r * .36).toFixed(2)}" rx="${(r * .52).toFixed(2)}" ry="${(r * .27).toFixed(2)}" fill="${glint}" opacity=".45"/>`;
      }).join('');
      return wrap(bay, 174, 96, `
        <!-- 선반에 닿는 주사위 밑면 그림자 -->
        <ellipse cx="-44" cy="-1.2" rx="54" ry="4.2" fill="#090401" opacity=".45"/>
        <ellipse cx="50" cy="-1.2" rx="40" ry="3.8" fill="#090401" opacity=".4"/>
        <ellipse cx="-46" cy="-2" rx="40" ry="3.2" fill="#060301" opacity=".45"/>
        <ellipse cx="48" cy="-2" rx="30" ry="2.8" fill="#060301" opacity=".45"/>
        <!-- 포인트 컬러 주사위 (뒤쪽 오른편) -->
        <g>
          <path d="M14 -52 L66 -52 L84 -67 L84 -15 L66 0 L14 0 Z" fill="${a}" stroke="${a}" stroke-width="3.6" stroke-linejoin="round"/>
          <path d="M14 -52 L66 -52 L84 -67 L84 -15 L66 0 L14 0 Z" fill="#1a0a06" opacity=".4"/>
          <!-- 윗면 -->
          <g transform="matrix(1 0 0.3461538 -0.2884615 14 -52)">
            <rect width="52" height="52" rx="6" fill="${a}"/>
            <rect width="52" height="52" rx="6" fill="#fff" opacity=".16"/>
            <path d="M7 1.5 H45" stroke="#fff" stroke-opacity=".55" stroke-width="1.3" stroke-linecap="round"/>
            <path d="M1.5 7 V45" stroke="#fff" stroke-opacity=".35" stroke-width="1.1" stroke-linecap="round"/>
            ${pips(2, 52, 4.6, '#fbf1de', '#8f3d2c', '#7a2b1f')}
          </g>
          <!-- 앞면 -->
          <g transform="translate(14 -52)">
            <rect width="52" height="52" rx="6" fill="${a}"/>
            <path d="M4 41 H48 V45 Q48 48 45 48 H7 Q4 48 4 45 Z" fill="#2a0e08" opacity=".22"/>
            <path d="M7 1.4 H45" stroke="#fff" stroke-opacity=".5" stroke-width="1.3" stroke-linecap="round"/>
            <path d="M1.4 7 V45" stroke="#fff" stroke-opacity=".32" stroke-width="1.1" stroke-linecap="round"/>
            ${pips(4, 52, 4.4, '#fbf1de', '#8f3d2c', '#7a2b1f')}
          </g>
          <!-- 오른쪽 면 -->
          <g transform="matrix(.3461538 -.2884615 0 1 66 -52)">
            <rect width="52" height="52" rx="6" fill="${a}"/>
            <rect width="52" height="52" rx="6" fill="#1a0a06" opacity=".26"/>
            <path d="M7 1.4 H45" stroke="#fff" stroke-opacity=".26" stroke-width="1.2" stroke-linecap="round"/>
            ${pips(1, 52, 4.8, '#fbf1de', '#6e2a1f', '#7a2b1f')}
          </g>
        </g>
        <!-- 크림 주사위 (앞쪽 왼편) -->
        <g>
          <path d="M-84 -64 L-20 -64 L4 -83 L4 -19 L-20 0 L-84 0 Z" fill="#c2ac88" stroke="#c2ac88" stroke-width="4" stroke-linejoin="round"/>
          <!-- 윗면 -->
          <g transform="matrix(1 0 0.375 -0.296875 -84 -64)">
            <rect width="64" height="64" rx="7" fill="#fffaf0"/>
            <path d="M8 1.6 H56" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".9"/>
            <path d="M1.6 8 V56" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>
            <path d="M10 61 H54" stroke="#bda98a" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>
            ${pips(3, 64, 5, '#28323e', '#d8c8ab', '#7890a5')}
          </g>
          <!-- 앞면 -->
          <g transform="translate(-84 -64)">
            <rect width="64" height="64" rx="7" fill="#f3e9d6"/>
            <path d="M5 51 H59 V55 Q59 59 55 59 H9 Q5 59 5 55 Z" fill="#b6a180" opacity=".32"/>
            <path d="M7 1.4 H57" stroke="#fffdf7" stroke-width="1.5" stroke-linecap="round" opacity=".9"/>
            <path d="M1.4 9 V55" stroke="#fffdf7" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>
            ${pips(5, 64, 5.25, '#28323e', '#d3c2a5', '#7890a5')}
          </g>
          <!-- 오른쪽 면 -->
          <g transform="matrix(.375 -.296875 0 1 -20 -64)">
            <rect width="64" height="64" rx="7" fill="#d8c7ab"/>
            <path d="M6 56 H58" stroke="#a8947a" stroke-width="1.1" stroke-linecap="round" opacity=".55"/>
            <path d="M7 1.3 H57" stroke="#fff" stroke-opacity=".5" stroke-width="1.2" stroke-linecap="round"/>
            ${pips(6, 64, 4.65, '#28323e', '#bfae91', '#7890a5')}
          </g>
        </g>`, 86);
    },

    telescope(bay, item) {
      const a = esc(item.accent || '#e5c07b');
      const nrm = (x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1; return [dy / L, -dx / L]; };
      const lg = (x1, y1, x2, y2, w1, w2, s = 1, off = 0) => {
        const [nx, ny] = nrm(x1, y1, x2, y2), a1 = w1 * s, a2 = w2 * s, ox = nx * off, oy = ny * off;
        const p = (x, y, k) => `${(x + ox + nx * k).toFixed(1)} ${(y + oy + ny * k).toFixed(1)}`;
        return `M${p(x1, y1, a1)} L${p(x2, y2, a2)} L${p(x2, y2, -a2)} L${p(x1, y1, -a1)} Z`;
      };
      const lp = (x1, y1, x2, y2, w1, w2, t, k = 0) => {
        const [nx, ny] = nrm(x1, y1, x2, y2), w = w1 + (w2 - w1) * t;
        return `${(x1 + (x2 - x1) * t + nx * w * k).toFixed(1)} ${(y1 + (y2 - y1) * t + ny * w * k).toFixed(1)}`;
      };
      const ln = (x1, y1, x2, y2, w1, w2, t0, t1, k = 0) => `M${lp(x1, y1, x2, y2, w1, w2, t0, k)} L${lp(x1, y1, x2, y2, w1, w2, t1, k)}`;
      const band = (x1, y1, x2, y2, w1, w2, t) => `M${lp(x1, y1, x2, y2, w1, w2, t, -1)} L${lp(x1, y1, x2, y2, w1, w2, t, 1)}`;
      const woodLeg = (x1, y1, x2, y2, w1, w2, base, lit, spec) => `<path d="${lg(x1, y1, x2, y2, w1, w2)}" fill="${base}"/><path d="${lg(x1, y1, x2, y2, w1, w2, .56, -.9)}" fill="${lit}"/><path d="${ln(x1, y1, x2, y2, w1, w2, .1, .9, -.64)}" fill="none" stroke="${spec}" stroke-opacity=".8" stroke-width="1.2" stroke-linecap="round"/>`;
      return wrap(bay, 192, 178, `
        <g transform="translate(-12 0)">
          <!-- 삼각대 접지 그림자 -->
          <ellipse cx="-2" cy="1" rx="72" ry="6.2" fill="#070301" opacity=".4"/>
          <ellipse cx="-64" cy="1.4" rx="17" ry="4.2" fill="#070301" opacity=".5"/>
          <ellipse cx="64" cy="1.4" rx="17" ry="4.2" fill="#070301" opacity=".5"/>
          <ellipse cx="12" cy="-6.6" rx="10" ry="3" fill="#070301" opacity=".45"/>
          <!-- 뒷다리 -->
          ${woodLeg(0, -104, 12, -9, 4.2, 2.5, '#46301f', '#5e422c', '#7c5b3d')}
          <path d="${band(0, -104, 12, -9, 4.2, 2.5, .56)}" stroke="#8c6a41" stroke-width="2.2"/>
          <path d="${band(0, -104, 12, -9, 4.2, 2.5, .89)}" stroke="#7a5a34" stroke-width="2.8"/>
          <!-- 왼쪽 앞다리 -->
          ${woodLeg(-5, -104, -64, -.5, 5.2, 3.2, '#6b462b', '#91603b', '#be8c5c')}
          <path d="${band(-5, -104, -64, -.5, 5.2, 3.2, .135)}" stroke="#c69c59" stroke-width="3.2"/>
          <path d="${band(-5, -104, -64, -.5, 5.2, 3.2, .152)}" stroke="#f4dca2" stroke-opacity=".65" stroke-width=".9"/>
          <path d="${band(-5, -104, -64, -.5, 5.2, 3.2, .862)}" stroke="#c09552" stroke-width="3.4"/>
          <path d="${band(-5, -104, -64, -.5, 5.2, 3.2, .884)}" stroke="#6e4c2a" stroke-opacity=".55" stroke-width="1"/>
          <!-- 오른쪽 앞다리 -->
          ${woodLeg(5, -104, 64, -.5, 5.2, 3.2, '#644027', '#845a39', '#a87951')}
          <path d="${band(5, -104, 64, -.5, 5.2, 3.2, .135)}" stroke="#bd9352" stroke-width="3.2"/>
          <path d="${band(5, -104, 64, -.5, 5.2, 3.2, .152)}" stroke="#eed79d" stroke-opacity=".55" stroke-width=".9"/>
          <path d="${band(5, -104, 64, -.5, 5.2, 3.2, .862)}" stroke="#b68c4c" stroke-width="3.4"/>
          <path d="${band(5, -104, 64, -.5, 5.2, 3.2, .884)}" stroke="#664528" stroke-opacity=".55" stroke-width="1"/>
          <!-- 다리 연결 스프레더 -->
          <path d="M${lp(-5, -104, -64, -.5, 5.2, 3.2, .6)} L${lp(0, -104, 12, -9, 4.2, 2.5, .52)}" stroke="#8d6a42" stroke-width="1.7" stroke-linecap="round" opacity=".85"/>
          <path d="M${lp(5, -104, 64, -.5, 5.2, 3.2, .6)} L${lp(0, -104, 12, -9, 4.2, 2.5, .6)}" stroke="#7e5c38" stroke-width="1.7" stroke-linecap="round" opacity=".85"/>
          <g fill="#d9b574">
            <circle cx="${lp(-5, -104, -64, -.5, 5.2, 3.2, .6).split(' ')[0]}" cy="${lp(-5, -104, -64, -.5, 5.2, 3.2, .6).split(' ')[1]}" r="1.9"/>
            <circle cx="${lp(5, -104, 64, -.5, 5.2, 3.2, .6).split(' ')[0]}" cy="${lp(5, -104, 64, -.5, 5.2, 3.2, .6).split(' ')[1]}" r="1.9"/>
            <circle cx="${lp(0, -104, 12, -9, 4.2, 2.5, .52).split(' ')[0]}" cy="${lp(0, -104, 12, -9, 4.2, 2.5, .52).split(' ')[1]}" r="1.9"/>
            <circle cx="${lp(0, -104, 12, -9, 4.2, 2.5, .6).split(' ')[0]}" cy="${lp(0, -104, 12, -9, 4.2, 2.5, .6).split(' ')[1]}" r="1.9"/>
          </g>
          <!-- 삼각대 허브 -->
          <rect x="-17" y="-106" width="34" height="16" rx="5.5" fill="#a77a3e"/>
          <rect x="-17" y="-106" width="34" height="6" rx="3" fill="#cda35e"/>
          <rect x="-13" y="-104.6" width="20" height="2.4" rx="1.2" fill="#f2d89a" opacity=".8"/>
          <rect x="-17" y="-95.5" width="34" height="4" rx="2" fill="#6b4a26" opacity=".5"/>
          <rect x="-11" y="-115" width="22" height="12" rx="4" fill="#b88a4a"/>
          <rect x="-9" y="-114" width="13" height="2.4" rx="1.2" fill="#ecc87f" opacity=".75"/>
          <!-- 포커서 & 접안부 -->
          <g transform="translate(0 -114) rotate(-26)">
            <rect x="-56" y="-7.6" width="10" height="15.2" rx="3" fill="#242a30"/>
            <rect x="-56" y="-7.6" width="10" height="3.8" rx="1.9" fill="#4e5964" opacity=".8"/>
            <rect x="-46" y="-5.4" width="11" height="10.8" rx="1.6" fill="#2e363e"/>
            <rect x="-46" y="-5.4" width="11" height="1.8" rx=".9" fill="#7e8c98" opacity=".4"/>
            <ellipse cx="-55.6" cy="0" rx="2" ry="6.2" fill="#3d4a54"/>
            <ellipse cx="-56" cy="-1.4" rx=".8" ry="2.8" fill="#b8ccd8" opacity=".55"/>
            <rect x="-39" y="-6.8" width="4.6" height="13.6" rx="1.6" fill="#cfa35c"/>
            <path d="M-36 -8 L-8 -13.2 L-8 13.2 L-36 8 Z" fill="#b08343"/>
            <path d="M-36 -8 L-8 -13.2 L-8 -9.4 L-36 -4.5 Z" fill="#dfba73"/>
            <path d="M-36 -5 L-8 -9.8 L-8 -8 L-36 -3.2 Z" fill="#f7e4b2" opacity=".8"/>
            <path d="M-36 4.2 L-8 8 L-8 13.2 L-36 8 Z" fill="#886136"/>
            <!-- 메인 경통 -->
            <rect x="-8" y="-13.6" width="68" height="27.2" fill="#bd8f4e"/>
            <rect x="-8" y="-13.6" width="68" height="9.4" fill="#dcb670"/>
            <rect x="-8" y="-12.8" width="68" height="3.4" fill="${a}"/>
            <rect x="-8" y="-9" width="68" height="1.3" fill="#fff2cd" opacity=".7"/>
            <rect x="-8" y="5.2" width="68" height="7.4" fill="#946a3a"/>
            <rect x="-8" y="10.4" width="68" height="3.2" fill="#6c4a28"/>
            <!-- 경통 이음 링 & 장식 밴드 -->
            <rect x="-11" y="-14.8" width="6" height="29.6" rx="2.4" fill="#d3a862"/>
            <rect x="-9.6" y="-13.4" width="2" height="9" rx="1" fill="#fbe8ba" opacity=".85"/>
            <rect x="27" y="-14.5" width="5.6" height="29" rx="2" fill="#a1743a"/>
            <rect x="28.2" y="-13.4" width="1.8" height="9" rx=".9" fill="#e8c37b" opacity=".8"/>
            <rect x="53" y="-14.6" width="4.6" height="29.2" rx="2" fill="#d1a75f"/>
            <rect x="12" y="-5.6" width="9" height="5.2" rx="1.5" fill="#7b5731" opacity=".55"/>
            <!-- 포커스 노브 -->
            <path d="M-28 -7 V-12" stroke="#896235" stroke-width="3.2" stroke-linecap="round"/>
            <circle cx="-28" cy="-16" r="4.5" fill="#c69b57"/>
            <circle cx="-28" cy="-16" r="2" fill="#876033"/>
            <circle cx="-29.3" cy="-17.3" r="1.15" fill="#fbe9bd" opacity=".85"/>
            <!-- 이슬막이 후드 -->
            <rect x="58" y="-18.5" width="31" height="37" rx="2.5" fill="#c29451"/>
            <rect x="58" y="-18.5" width="31" height="11" rx="2.5" fill="#e0ba74"/>
            <rect x="58" y="-16" width="31" height="4" fill="${a}"/>
            <rect x="58" y="-11.4" width="31" height="1.3" fill="#fff1ca" opacity=".65"/>
            <rect x="58" y="6.5" width="31" height="9" fill="#8e6537"/>
            <rect x="58" y="13.5" width="31" height="5" rx="2" fill="#714e2b"/>
            <rect x="55.5" y="-20" width="5.6" height="40" rx="2.4" fill="#e5c07b"/>
            <rect x="57" y="-18.4" width="1.8" height="12" rx=".9" fill="#fcebbf" opacity=".8"/>
            <rect x="55.5" y="-20" width="5.6" height="40" rx="2.4" fill="none" stroke="#6b4a27" stroke-opacity=".45" stroke-width=".9"/>
            <!-- 대물 렌즈 -->
            <ellipse cx="88" cy="0" rx="5.4" ry="18.2" fill="#876034"/>
            <ellipse cx="88.6" cy="0" rx="4.5" ry="16.5" fill="#d4aa64"/>
            <ellipse cx="89.1" cy="0" rx="3.6" ry="14.7" fill="#14232d"/>
            <ellipse cx="89.5" cy="0" rx="2.8" ry="12.7" fill="#3a6174"/>
            <path d="M89.2 -10.2 Q91.2 -6 91.2 0" stroke="#d8eff8" stroke-opacity=".65" stroke-width="1.7" fill="none" stroke-linecap="round"/>
            <path d="M88.4 -6 Q90 -2.5 90 1.5" stroke="#fff" stroke-opacity=".4" stroke-width=".9" fill="none" stroke-linecap="round"/>
            <!-- 파인더 스코프 -->
            <rect x="13" y="-17.5" width="5" height="9" rx="1.6" fill="#906738"/>
            <rect x="33" y="-17.5" width="5" height="9" rx="1.6" fill="#9c7140"/>
            <rect x="5" y="-26.6" width="40" height="9" rx="4.4" fill="#b48443"/>
            <rect x="8" y="-25.8" width="34" height="2.8" rx="1.4" fill="#ecc985"/>
            <rect x="8" y="-18.6" width="34" height="2.4" rx="1.2" fill="#805b32"/>
            <rect x="22" y="-27.2" width="3.6" height="10.2" rx="1.6" fill="#d7ad65"/>
            <rect x="4" y="-25.4" width="7" height="6.2" rx="1.8" fill="#2a3036"/>
            <rect x="42" y="-28" width="4.6" height="11.8" rx="2.2" fill="#ddb670"/>
            <ellipse cx="46.8" cy="-22.1" rx="2.4" ry="5.6" fill="#1a2c37"/>
            <ellipse cx="46.8" cy="-22.1" rx="1.2" ry="3.8" fill="#41677a"/>
            <path d="M46.8 -25 V-23.4" stroke="#c6e2ef" stroke-opacity=".55" stroke-width=".8" stroke-linecap="round"/>
          </g>
          <!-- 포크 마운트 암 & 피벗 볼트 -->
          <rect x="-22" y="-125" width="9.5" height="26" rx="4.4" fill="#b08345"/>
          <rect x="-20.2" y="-121" width="2" height="17" rx="1" fill="#f2d79c" opacity=".75"/>
          <rect x="12.5" y="-125" width="9.5" height="26" rx="4.4" fill="#a77a3f"/>
          <rect x="14.3" y="-121" width="2" height="17" rx="1" fill="#e8cb8c" opacity=".6"/>
          <circle cx="-17.2" cy="-114" r="4.7" fill="#a97c41" stroke="#5f4020" stroke-width=".9"/>
          <circle cx="-17.2" cy="-114" r="2.5" fill="#edcd8a"/>
          <circle cx="-18.1" cy="-115.1" r="1.1" fill="#fff5d8" opacity=".9"/>
          <circle cx="17.2" cy="-114" r="4.7" fill="#a3763d" stroke="#5f4020" stroke-width=".9"/>
          <circle cx="17.2" cy="-114" r="2.4" fill="#e3bf7a"/>
          <circle cx="16.3" cy="-115.1" r="1.1" fill="#fff5d8" opacity=".8"/>
          <!-- 천체 스파클 -->
          <path d="M74 -152 l1.6 4.6 4.6 1.6 -4.6 1.6 -1.6 4.6 -1.6 -4.6 -4.6 -1.6 4.6 -1.6 z" fill="#fff0c9" opacity=".85"/>
        </g>`, 86);
    },

    compass(bay, item) {
      const a = esc(item.accent || '#cf5746');
      const knurl = Array.from({ length: 60 }, (_, i) => {
        const g = i * 6 * Math.PI / 180, s = Math.sin(g), c = Math.cos(g);
        return `<path d="M${(62.1 * s).toFixed(2)} ${(62.1 * c).toFixed(2)} L${(65.4 * s).toFixed(2)} ${(65.4 * c).toFixed(2)}"/>`;
      }).join('');
      let dialTicks = '';
      for (let i = 0; i < 72; i++) {
        const g = i * 5 * Math.PI / 180, major = i % 6 === 0, mid = i % 2 === 0;
        const r2 = major ? 44.4 : mid ? 47.4 : 49.2;
        dialTicks += `<path d="M${(Math.sin(g) * 51.6).toFixed(2)} ${(-Math.cos(g) * 51.6).toFixed(2)} L${(Math.sin(g) * r2).toFixed(2)} ${(-Math.cos(g) * r2).toFixed(2)}" stroke="${major ? '#3e3327' : '#5c4c3b'}" stroke-opacity="${major ? '.92' : mid ? '.7' : '.42'}" stroke-width="${major ? 1.5 : mid ? '.95' : '.68'}" stroke-linecap="round"/>`;
      }
      const rc = (r, g) => `${(Math.sin(g) * r).toFixed(2)} ${(-Math.cos(g) * r).toFixed(2)}`;
      let rose = '';
      for (let i = 0; i < 4; i++) {
        const c = i * Math.PI / 2 + Math.PI / 4;
        rose += `<path d="M0 0 L${rc(15.4, c)} L${rc(4.8, c - Math.PI / 8)} Z" fill="#e8d3a9"/><path d="M0 0 L${rc(15.4, c)} L${rc(4.8, c + Math.PI / 8)} Z" fill="#b39765"/>`;
      }
      for (let i = 0; i < 4; i++) {
        const c = i * Math.PI / 2;
        rose += `<path d="M0 0 L${rc(25, c)} L${rc(4.8, c - Math.PI / 8)} Z" fill="#f4e4c2"/><path d="M0 0 L${rc(25, c)} L${rc(4.8, c + Math.PI / 8)} Z" fill="#8f7650"/>`;
      }
      const starPoly = (cx, cy, r1, r2, rot) => {
        const p = [];
        for (let i = 0; i < 16; i++) {
          const rr = i % 2 ? r2 : r1, g = rot + i * Math.PI / 8;
          p.push(`${(cx + Math.sin(g) * rr).toFixed(1)} ${(cy - Math.cos(g) * rr).toFixed(1)}`);
        }
        return 'M' + p.join(' L') + ' Z';
      };
      const lidRays = Array.from({ length: 24 }, (_, i) => {
        const g = i * 15 * Math.PI / 180, r1 = i % 3 === 0 ? 26.5 : 27.8;
        return `<path d="M${rc(r1, g)} L${rc(31.2, g)}"/>`;
      }).join('');
      return wrap(bay, 142, 170, `
        <!-- 나침반 접지 그림자 -->
        <ellipse cx="0" cy="-1.5" rx="64" ry="4.2" fill="#090401" opacity=".45"/>
        <ellipse cx="0" cy="-3" rx="58" ry="3.6" fill="#060301" opacity=".35"/>
        <!-- 열린 뚜껑 (뒤쪽) -->
        <ellipse cx="0" cy="-102" rx="51" ry="42" fill="#a97c42" stroke="#6c4a27" stroke-width="1"/>
        <ellipse cx="0" cy="-102" rx="48.2" ry="39.3" fill="#d1a761"/>
        <path d="M-47.9 -116.4 A51 42 0 0 1 -17.4 -141.5" fill="none" stroke="#f7e3b0" stroke-width="1.8" stroke-linecap="round" opacity=".78"/>
        <path d="M45.8 -96 A51 42 0 0 1 27.6 -134" fill="none" stroke="#7a5730" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>
        <ellipse cx="0" cy="-102" rx="42.6" ry="34.3" fill="#ba8d4d"/>
        <ellipse cx="0" cy="-102" rx="41.2" ry="33" fill="none" stroke="#e5c383" stroke-opacity=".5" stroke-width="1"/>
        <g transform="translate(0 -104)" stroke="#87623a" stroke-opacity=".55" stroke-width=".8" fill="none">${lidRays}</g>
        <path d="${starPoly(0, -104, 22, 6.2, 0)}" fill="#946c36" opacity=".7"/>
        <path d="${starPoly(0, -105.2, 20, 5.4, Math.PI / 8)}" fill="#ebcc8e" opacity=".4"/>
        <circle cx="0" cy="-104" r="25.5" fill="none" stroke="#8d6737" stroke-opacity=".45" stroke-width="1"/>
        <!-- 뚜껑 고리 -->
        <rect x="-3.8" y="-147.5" width="7.6" height="9" rx="2.6" fill="#b38544"/>
        <rect x="-2.4" y="-146.2" width="1.8" height="5" rx=".9" fill="#f5dca0" opacity=".7"/>
        <ellipse cx="0" cy="-155.2" rx="8.4" ry="10" fill="none" stroke="#b5894a" stroke-width="4.4"/>
        <path d="M-6.6 -160.2 A8.4 10 0 0 1 2.2 -164.8" fill="none" stroke="#f6dfa8" stroke-width="1.4" stroke-linecap="round" opacity=".85"/>
        <!-- 케이스 두께 (앞쪽 측벽) -->
        <path d="M-66 -48 A66 39 0 0 0 66 -48 L66 -39 A66 39 0 0 1 -66 -39 Z" fill="#8b6436"/>
        <path d="M-66 -48 A66 39 0 0 0 -28 -11.7" fill="none" stroke="#d6ac66" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>
        <path d="M-66 -39 A66 39 0 0 0 66 -39" fill="none" stroke="#4d331c" stroke-width="1.4" opacity=".55"/>
        <path d="M-40 -12.9 A66 39 0 0 0 40 -12.9" fill="none" stroke="#a67b45" stroke-width="1.1" opacity=".7"/>
        <!-- 베젤 & 노칭 -->
        <ellipse cx="0" cy="-48" rx="66" ry="39" fill="#c89953" stroke="#6d4b27" stroke-width="1.1"/>
        <g transform="translate(0 -48) scale(1 .590909)" fill="none" stroke="#6e4c27" stroke-opacity=".55" stroke-width=".9">${knurl}</g>
        <path d="M-63.8 -57.6 A66 39 0 0 1 -11.5 -86.4" fill="none" stroke="#f5e1aa" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>
        <ellipse cx="0" cy="-48" rx="60" ry="35.45" fill="#a67a42"/>
        <ellipse cx="0" cy="-48" rx="59" ry="34.86" fill="none" stroke="#f0d89c" stroke-opacity=".55" stroke-width="1.1"/>
        <ellipse cx="0" cy="-48" rx="57.4" ry="33.92" fill="#8b6334"/>
        <!-- 다이얼 -->
        <g transform="translate(0 -48) scale(1 .590909)">
          <circle r="55" fill="#f5ecd8"/>
          <circle r="54.4" fill="none" stroke="#fffaf0" stroke-opacity=".7" stroke-width="1.2"/>
          <path d="M31 -41 A52 52 0 0 1 44.5 28 A49 49 0 0 0 31 -41 Z" fill="#a68f6e" opacity=".25"/>
          <circle r="51.8" fill="none" stroke="#c9b692" stroke-opacity=".8" stroke-width="1.3"/>
          <g fill="none">${dialTicks}</g>
          <circle r="41.2" fill="none" stroke="#b29a74" stroke-opacity=".6" stroke-width=".9"/>
          <circle r="39.6" fill="none" stroke="#b29a74" stroke-opacity=".35" stroke-width=".6"/>
          <!-- 방위 글자 -->
          <g font-family="Georgia, 'Times New Roman', serif" font-weight="700" text-anchor="middle">
            <text x="0" y="-30.6" font-size="14" fill="${a}">N</text>
            <text x="35.3" y="4.6" font-size="12.6" fill="#3f3327">E</text>
            <text x="0" y="40" font-size="12.6" fill="#3f3327">S</text>
            <text x="-35.3" y="4.6" font-size="12.6" fill="#3f3327">W</text>
            <g font-size="6.1" fill="#6d5c48" opacity=".85">
              <text x="25.4" y="-23.7">NE</text><text x="25.4" y="26.6">SE</text>
              <text x="-25.4" y="26.6">SW</text><text x="-25.4" y="-23.7">NW</text>
            </g>
          </g>
          <!-- 컴퍼스 로즈 -->
          <circle r="26.6" fill="none" stroke="#b59e79" stroke-opacity=".7" stroke-width="1"/>
          ${rose}
          <circle r="3.4" fill="#c9b38c"/>
          <!-- 자침 -->
          <g transform="rotate(34)">
            <path d="M0 -34 L5.4 0 L0 34 L-5.4 0 Z" transform="translate(1.7 2.4)" fill="#3d2d1f" opacity=".25"/>
            <path d="M0 -34 L-5.2 0 L0 0 Z" fill="#e47a66"/>
            <path d="M0 -34 L5.2 0 L0 0 Z" fill="${a}"/>
            <path d="M0 34 L-5.2 0 L0 0 Z" fill="#29435a"/>
            <path d="M0 34 L5.2 0 L0 0 Z" fill="#142534"/>
            <path d="M0 -32 V32" stroke="#fffaf0" stroke-opacity=".28" stroke-width=".6"/>
          </g>
          <!-- 중심 피벗 -->
          <circle r="5.2" fill="#c89d59" stroke="#6e4c28" stroke-width="1"/>
          <circle r="2.3" fill="#7f5a30"/>
          <circle cx="-1.4" cy="-1.6" r="1.2" fill="#fff4d0" opacity=".8"/>
          <!-- 유리 반사 -->
          <path d="M-49 -19 A52.5 52.5 0 0 1 -10 -51.7 L-3.5 -48.2 A47.5 47.5 0 0 0 -42.4 -14.6 Z" fill="#fff" opacity=".24"/>
          <path d="M-45.5 -31 A52.5 52.5 0 0 1 -31 -44" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M24 41.5 A48.5 48.5 0 0 0 43.5 20.5" fill="none" stroke="#fff" stroke-opacity=".15" stroke-width="2.6" stroke-linecap="round"/>
        </g>
        <ellipse cx="0" cy="-48" rx="55" ry="32.5" fill="none" stroke="#dcc9a6" stroke-opacity=".55" stroke-width="1"/>
        <!-- 경첩 -->
        <rect x="-14" y="-90" width="28" height="9" rx="4" fill="#b08345" stroke="#6c4a27" stroke-width=".8"/>
        <rect x="-11.5" y="-89" width="12" height="2.2" rx="1.1" fill="#f1d692" opacity=".8"/>
        <path d="M-4 -89.6 V-81.4 M4 -89.6 V-81.4" stroke="#6c4a27" stroke-width="1" opacity=".75"/>
        <circle cx="-14" cy="-85.5" r="1.4" fill="#e7c27e"/><circle cx="14" cy="-85.5" r="1.4" fill="#e7c27e"/>`, 70);
    },

    /* ── 6. 인테리어 · 조명 (9종) ──────────────────────────────────────── */
    snowglobe(bay, item) {
      const a = esc(item.accent || '#5d86a6');
      const flakes = [
        [-40, -151, 1.25, 30, 7.2, -.7, 5, 2.8, -1.1, 1],
        [-24, -159, 1.05, 38, 8.0, -3.1, -4, 3.3, -.4, 0],
        [-10, -152, 1.25, 31, 6.5, -1.4, 4, 2.5, -1.7, 1],
        [8, -162, 1.05, 39, 8.5, -5.0, -5, 3.1, -2.2, 0],
        [25, -153, 1.2, 36, 7.5, -2.1, 5, 2.9, -.8, 1],
        [41, -143, 1.05, 36, 6.8, -4.0, 3, 2.4, -1.9, 0],
        [-35, -134, 1.15, 27, 6.0, -2.7, 4, 2.6, -.2, 1],
        [-16, -136, 1.0, 29, 6.9, -5.7, -3, 3.0, -1.5, 0],
        [7, -131, 1.2, 25, 5.7, -.8, 4, 2.2, -1.0, 1],
        [30, -129, 1.05, 27, 6.5, -3.0, -4, 2.8, -2.3, 0],
        [-47, -114, 1.0, 21, 5.4, -1.1, 3, 2.1, -.6, 1],
        [44, -110, 1.1, 20, 5.9, -4.3, -3, 2.4, -1.8, 0]
      ];
      const snowMarkup = flakes.map(([x, y, s, fall, dur, delay, drift, swayDur, swayDelay, star]) => {
        const shape = star
          ? `<path d="M0 ${f(-s * 1.8)}V${f(s * 1.8)}M${f(-s * 1.55)} ${f(-s * .9)}L${f(s * 1.55)} ${f(s * .9)}M${f(-s * 1.55)} ${f(s * .9)}L${f(s * 1.55)} ${f(-s * .9)}" fill="none" stroke="#ffffff" stroke-width="${f(s * .5)}" stroke-linecap="round"/><circle r="${f(s * .55)}" fill="#ffffff"/>`
          : `<circle r="${f(s)}" fill="#ffffff"/>`;
        return `<g class="snowglobe-flake" style="--flake-fall:${fall}px;--flake-duration:${dur}s;--flake-delay:${delay}s"><g class="snowglobe-flake-sway" style="--flake-drift:${drift}px;--flake-sway-duration:${swayDur}s;--flake-sway-delay:${swayDelay}s"><g transform="translate(${x} ${y})">${shape}</g></g></g>`;
      }).join('');
      return wrap(bay, 168, 184, `
        <defs>
          <clipPath id="snowglobeScene-${bay.id}"><circle cx="0" cy="-112" r="59.4"/></clipPath>
        </defs>

        <!-- turned walnut pedestal, softly lit from the left -->
        <path d="M-45 -44 C-44 -36 -39 -31 -34 -27 C-37 -23 -39 -19 -39 -15 C-44 -12 -48 -8 -47 -4 C-46 -1 -42 0 -36 0 H36 C42 0 46 -1 47 -4 C48 -8 44 -12 39 -15 C39 -19 37 -23 34 -27 C39 -31 44 -36 45 -44 Z" fill="#6b442a"/>
        <ellipse cx="0" cy="-45" rx="47" ry="8.2" fill="#8c5d3a"/>
        <path d="M-46 -45 Q0 -35 46 -45" fill="none" stroke="#c18a59" stroke-width="2.1" stroke-linecap="round" opacity=".58"/>
        <path d="M-44 -43 C-43 -35 -38 -31 -33 -27 C-36 -23 -38 -19 -38 -15 C-42 -12 -46 -9 -46 -4 C-43 -11 -37 -15 -33 -19 C-31 -23 -30 -27 -29 -31 C-36 -35 -40 -39 -42 -44 Z" fill="#c18d5e" opacity=".37"/>
        <path d="M37 -42 C40 -35 42 -31 36 -26 C40 -21 42 -15 46 -9 C44 -4 41 -2 36 0 C39 -5 38 -11 34 -16 C36 -21 35 -26 30 -31 C35 -34 38 -38 37 -42 Z" fill="#2c1a0e" opacity=".28"/>
        <ellipse cx="0" cy="-27.5" rx="34" ry="5.6" fill="#8c5d39"/>
        <path d="M-32 -28.5 Q0 -23 32 -28.5" fill="none" stroke="#d29c67" stroke-width="1.7" stroke-linecap="round" opacity=".55"/>
        <ellipse cx="0" cy="-26.1" rx="33" ry="4.7" fill="#5b391f" opacity=".35"/>
        <path d="M-47 -9 C-35 -3 35 -3 47 -9 L43 -2 C28 2 -28 2 -43 -2 Z" fill="#51311b" opacity=".7"/>
        <path d="M-43 -10 C-28 -5 28 -5 43 -10" fill="none" stroke="#bb8455" stroke-width="1.7" stroke-linecap="round" opacity=".55"/>
        <g fill="none" stroke="#3f291a" stroke-linecap="round" opacity=".3">
          <path d="M-27 -40 C-23 -35 -27 -30 -23 -25" stroke-width="1.2"/>
          <path d="M24 -39 C21 -34 26 -29 23 -23" stroke-width="1.1"/>
          <path d="M-31 -12 C-19 -8 -9 -9 -2 -10 M8 -9 C16 -8 25 -10 32 -13" stroke-width="1.2"/>
        </g>

        <!-- solid glass globe with an embedded winter diorama -->
        <circle cx="0" cy="-112" r="60" fill="${a}"/>
        <g clip-path="url(#snowglobeScene-${bay.id})">
          <circle cx="0" cy="-112" r="60" fill="${a}"/>
          <circle cx="-22" cy="-146" r="42" fill="#d8eef6" opacity=".2"/>
          <path d="M4 -172 C36 -165 60 -138 60 -112 V-52 H16 C37 -72 44 -95 34 -120 C26 -140 15 -156 4 -172 Z" fill="#12273c" opacity=".24"/>
          <circle cx="27" cy="-147" r="15" fill="#fff3d3" opacity=".09"/>
          <circle cx="27" cy="-147" r="7.6" fill="#fff0c6"/>
          <circle cx="30" cy="-149.5" r="6.5" fill="#f3e2b7" opacity=".55"/>

          <!-- little stars above the snowline -->
          <g fill="#ffffff" opacity=".56">
            <circle cx="-25" cy="-154" r=".9"/><circle cx="-12" cy="-162" r=".7"/><circle cx="4" cy="-159" r=".8"/>
            <circle cx="17" cy="-163" r=".65"/><circle cx="44" cy="-145" r=".75"/><circle cx="-46" cy="-139" r=".7"/>
          </g>

          <!-- rolling hills and the snowy ground -->
          <path d="M-61 -82 C-48 -92 -35 -86 -23 -79 C-8 -90 14 -93 62 -78 L62 -50 H-61 Z" fill="#bdd3df" opacity=".8"/>
          <path d="M-62 -73 C-47 -82 -28 -76 -12 -69 C5 -63 24 -75 42 -73 C51 -72 58 -69 63 -66 L63 -50 H-62 Z" fill="#e5eff2"/>
          <path d="M-62 -63 C-44 -70 -24 -65 -5 -61 C16 -57 40 -65 63 -58 L63 -49 H-62 Z" fill="#f7faf7"/>
          <path d="M-58 -62 C-38 -67 -18 -62 -2 -59" fill="none" stroke="#c6d9e2" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>

          <!-- tall left fir: layered boughs with heavy snow caps -->
          <rect x="-38" y="-70" width="4.6" height="10" rx="1.6" fill="#593f31"/>
          <path d="M-49 -67 L-36 -91 L-23 -67 Q-36 -63 -49 -67 Z" fill="#2d5654"/>
          <path d="M-45 -79 L-36 -101 L-27 -79 Q-36 -75 -45 -79 Z" fill="#366765"/>
          <path d="M-40 -91 L-36 -110 L-32 -91 Z" fill="#427571"/>
          <path d="M-49 -67 Q-44 -76 -40 -83 Q-37 -83 -34 -77 Q-30 -71 -23 -67 Q-36 -63 -49 -67 Z" fill="#f1f6f4"/>
          <path d="M-45 -79 Q-41 -88 -37 -95 Q-33 -88 -27 -79 Q-36 -75 -45 -79 Z" fill="#f5f9f7"/>
          <path d="M-39.5 -91 L-36 -110 L-32.5 -91 Q-36 -87 -39.5 -91 Z" fill="#f8fbf9"/>
          <path d="M-43 -72 L-39 -78 M-29 -72 L-32 -77 M-40 -84 L-37 -91" fill="none" stroke="#234845" stroke-width="1.5" stroke-linecap="round" opacity=".6"/>

          <!-- right fir, slightly shorter and a deeper pine green -->
          <rect x="35" y="-65" width="4.2" height="9" rx="1.4" fill="#573e30"/>
          <path d="M25 -63 L36 -85 L47 -63 Q36 -59 25 -63 Z" fill="#295150"/>
          <path d="M29 -76 L36 -97 L43 -76 Q36 -72 29 -76 Z" fill="#336361"/>
          <path d="M33 -88 L36 -109 L39 -88 Z" fill="#3e716d"/>
          <path d="M25 -63 Q31 -69 34 -78 Q37 -72 41 -67 Q45 -63 47 -63 Q36 -59 25 -63 Z" fill="#f0f6f3"/>
          <path d="M29 -76 Q34 -85 36 -92 Q39 -85 43 -76 Q36 -72 29 -76 Z" fill="#f5f9f6"/>
          <path d="M32.5 -88 L36 -109 L39.5 -88 Q36 -85 32.5 -88 Z" fill="#f8fbf9"/>
          <path d="M33 -70 L35 -76 M41 -71 L39 -77" fill="none" stroke="#1e4240" stroke-width="1.4" stroke-linecap="round" opacity=".65"/>

          <!-- miniature gabled cottage, glowing windows and smoking chimney -->
          <g fill="#ffffff" opacity=".24">
            <circle cx="10" cy="-133" r="2.8"/><circle cx="14" cy="-138" r="3.6"/><circle cx="19" cy="-142" r="4.2"/>
          </g>
          <circle cx="-15" cy="-84" r="12" fill="#ffd47c" opacity=".16"/>
          <circle cx="4" cy="-86" r="8" fill="#ffd47c" opacity=".15"/>
          <rect x="0" y="-128" width="7.4" height="19" rx="1" fill="#765244"/>
          <rect x="-1" y="-130" width="9.4" height="3.6" rx="1.3" fill="#5e4034"/>
          <path d="M-1.8 -129.8 Q2.7 -133 8.2 -129.8 L7.5 -126.6 Q3 -128 -1 -126.4 Z" fill="#f8fbf9"/>
          <rect x="-23" y="-100" width="33" height="34" rx="1" fill="#e9dfcb"/>
          <path d="M10 -100 H19 V-67 H10 Z" fill="#c5b69f"/>
          <path d="M10 -100 L19 -95 V-66 H10 Z" fill="#cfc0a8"/>
          <path d="M-23 -100 L-6.5 -124 L10 -100 Z" fill="#e0d5c0"/>
          <g fill="none" stroke="#654437" stroke-linecap="round" stroke-linejoin="round">
            <path d="M-27 -100 L-6.5 -126 L14 -100" stroke-width="4.2"/>
            <path d="M10 -100 L19 -95" stroke-width="4"/>
            <path d="M-24 -67 H10" stroke-width="2.8"/>
          </g>
          <path d="M-27 -100 Q-20 -103 -15 -109 Q-10 -117 -6.5 -127 Q-2 -118 4 -110 Q9 -103 14 -100" fill="none" stroke="#f8fbf9" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M-25 -97 Q-17 -101 -11 -111 M9 -103 Q12 -100 14 -99" fill="none" stroke="#d6e7eb" stroke-width="1.5" stroke-linecap="round" opacity=".95"/>
          <path d="M10 -100 L19 -95" fill="none" stroke="#f8fbf9" stroke-width="4.2" stroke-linecap="round"/>
          <g fill="#f5f9f7">
            <circle cx="-25.5" cy="-97" r="2.8"/><circle cx="12.5" cy="-97.2" r="2.6"/><circle cx="-6.5" cy="-123.5" r="2.5"/>
          </g>
          <g fill="none" stroke="#baa890" stroke-width=".8" opacity=".65">
            <path d="M-20 -94 V-69 M-16.5 -97 V-69 M-10 -99 V-69 M1 -98 V-69 M5 -97 V-69"/>
          </g>

          <!-- arched, warm windows with mullions -->
          <path d="M-18.5 -80 V-90 Q-14 -93.2 -9.5 -90 V-80 Z" fill="#ffd27a" stroke="#5e4135" stroke-width="1.5"/>
          <path d="M-14 -91.5 V-80 M-18.5 -85 H-9.5" fill="none" stroke="#76523d" stroke-width="1.1"/>
          <path d="M-19.5 -79.2 Q-14 -77.2 -8.5 -79.2" fill="none" stroke="#f8fbf9" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M.5 -83 V-92 Q4.5 -94.6 8.5 -92 V-83 Z" fill="#ffd27a" stroke="#5e4135" stroke-width="1.5"/>
          <path d="M4.5 -93 V-83 M.5 -87.7 H8.5" fill="none" stroke="#76523d" stroke-width="1"/>
          <path d="M-.3 -82.2 Q4.5 -80.4 9.3 -82.2" fill="none" stroke="#f8fbf9" stroke-width="2" stroke-linecap="round"/>
          <circle cx="-6.5" cy="-108" r="4.5" fill="#ffd27a" stroke="#5e4135" stroke-width="1.3"/>
          <path d="M-11 -108 H-2 M-6.5 -112.5 V-103.5" fill="none" stroke="#76523d" stroke-width="1"/>
          <path d="M-4.6 -67 V-81 Q-1.6 -85 1.4 -81 V-67 Z" fill="#6c4838" stroke="#573a2e" stroke-width="1.1"/>
          <circle cx=".3" cy="-74" r="1" fill="#f3cd84"/>
          <path d="M-23 -68.5 H10" fill="none" stroke="#ac9a82" stroke-width="2.3"/>
          <g fill="#8e7c67" opacity=".7">
            <circle cx="-19" cy="-66.8" r="1.1"/><circle cx="-12" cy="-66.6" r="1.3"/><circle cx="-20" cy="-65.4" r=".8"/>
            <circle cx="5" cy="-66.7" r="1.1"/><circle cx="9" cy="-65.9" r=".8"/>
          </g>

          <!-- tiny lamppost and footprints in the snow -->
          <circle cx="22" cy="-85" r="7" fill="#ffd37b" opacity=".19"/>
          <path d="M22 -66 V-84" fill="none" stroke="#4e4037" stroke-width="2" stroke-linecap="round"/>
          <path d="M19 -86 H25 L24 -90 Q22 -92.4 20 -90 Z" fill="#f4c56e" stroke="#5b4134" stroke-width="1"/>
          <path d="M18.5 -89.6 Q22 -93 25.5 -89.6" fill="none" stroke="#f8fbf9" stroke-width="2.1" stroke-linecap="round"/>
          <ellipse cx="22" cy="-65.2" rx="4.6" ry="1.8" fill="#b9cfd9" opacity=".75"/>
          <g fill="#9dbbca" opacity=".7">
            <ellipse cx="-1" cy="-63.2" rx="1.7" ry=".9"/><ellipse cx="2" cy="-60.8" rx="1.7" ry=".9"/>
            <ellipse cx="5" cy="-58.5" rx="1.7" ry=".85"/><ellipse cx="9" cy="-56.5" rx="1.5" ry=".75"/>
          </g>

          <!-- twelve animated flakes, all clipped to the glass sphere -->
          ${snowMarkup}

          <!-- flat glass sheen: one broad soft streak and two crisp crescent glints -->
          <path d="M-31 -165 L-18 -169 L12 -75 L-1 -68 Z" fill="#ffffff" opacity=".055"/>
          <path d="M-42 -146 C-40 -159 -31 -168 -19 -173" fill="none" stroke="#ffffff" stroke-width="5.2" stroke-linecap="round" opacity=".55"/>
          <path d="M-47 -134 C-47 -139 -46 -143 -44 -147" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" opacity=".32"/>
          <path d="M42 -78 C51 -90 55 -107 53 -123" fill="none" stroke="#dceff3" stroke-width="2.8" stroke-linecap="round" opacity=".22"/>
          <circle cx="45" cy="-72" r="1.5" fill="#ffffff" opacity=".4"/>
        </g>
        <circle cx="0" cy="-112" r="60" fill="none" stroke="#eaf6f8" stroke-width="2" stroke-opacity=".62"/>
        <circle cx="0" cy="-112" r="57.5" fill="none" stroke="#ffffff" stroke-width="1" stroke-opacity=".15"/>
        <path d="M-39 -136 C-36 -145 -30 -153 -22 -159" fill="none" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round" opacity=".3"/>

        <!-- brass collar joining the globe and the walnut base -->
        <path d="M-51 -61 C-33 -51 33 -51 51 -61 L47 -47 C30 -37 -30 -37 -47 -47 Z" fill="#aa7c3d"/>
        <path d="M-49 -60 C-32 -51 32 -51 49 -60" fill="none" stroke="#f4d797" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M-49 -59.5 C-34 -52 34 -52 49 -59.5" fill="none" stroke="#fff1c7" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>
        <path d="M-46.5 -48 C-29 -38.5 29 -38.5 46.5 -48" fill="none" stroke="#6e4923" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>
        <g fill="#f0cf8c" stroke="#8f672f" stroke-width=".45">
          <circle cx="-36" cy="-53" r="1.35"/><circle cx="-24" cy="-50" r="1.4"/><circle cx="-12" cy="-48.3" r="1.4"/>
          <circle cx="0" cy="-47.8" r="1.4"/><circle cx="12" cy="-48.3" r="1.4"/><circle cx="24" cy="-50" r="1.4"/><circle cx="36" cy="-53" r="1.35"/>
        </g>

        <!-- engraved brass nameplate on the walnut body -->
        <ellipse cx="0" cy="-17.8" rx="24" ry="7.1" fill="#a47739"/>
        <ellipse cx="0" cy="-18.5" rx="22.3" ry="5.9" fill="#e1b972"/>
        <path d="M-20 -20 C-15 -23.5 -7 -24.5 0 -24.6 C8 -24.5 15 -23.4 20 -20" fill="none" stroke="#fff0c5" stroke-width="1.2" stroke-linecap="round" opacity=".78"/>
        <ellipse cx="0" cy="-18.4" rx="20.4" ry="4.9" fill="none" stroke="#8d652f" stroke-width=".8" opacity=".7"/>
        <path d="M0 -21.5 L1.55 -19.2 L4.2 -18.5 L1.8 -16.9 L2.2 -14.3 L0 -15.6 L-2.2 -14.3 L-1.8 -16.9 L-4.2 -18.5 L-1.55 -19.2 Z" fill="#926b33" opacity=".85"/>
        <path d="M-15 -18.7 H-6.5 M6.5 -18.7 H15" fill="none" stroke="#9a723a" stroke-width="1" stroke-linecap="round" opacity=".75"/>
        <circle cx="-17.2" cy="-18.6" r=".95" fill="#8f6730"/><circle cx="17.2" cy="-18.6" r=".95" fill="#8f6730"/>
        <g fill="#f2d291" stroke="#8c642e" stroke-width=".5">
          <circle cx="-29" cy="-22.4" r="1.6"/><circle cx="29" cy="-22.4" r="1.6"/>
          <circle cx="-30.5" cy="-9.7" r="1.25"/><circle cx="30.5" cy="-9.7" r="1.25"/>
        </g>
      `, 62);
    },

    moonlamp(bay, item) {
      const a = esc(item.accent || '#fae0a2');
      return wrap(bay, 180, 184, `
        <!-- 부드러운 달빛 후광 -->
        <circle class="candle-halo" cx="0" cy="-102" r="84" fill="url(#lampHalo)"/>
        <!-- 원목 교차 크래들 스탠드 (바닥 밀착) -->
        <path d="M-42 0 L-20 -52 M42 0 L20 -52 M-32 -16 H32" stroke="#5e3f2b" stroke-width="8.5" stroke-linecap="round"/>
        <path d="M-42 0 L-20 -52 M42 0 L20 -52" stroke="#7c563a" stroke-width="3" stroke-linecap="round" opacity=".5"/>
        <!-- 입체 달 본체 + 다층 분화구(바다) 텍스처 + 가장자리 구면 음영 -->
        <circle cx="0" cy="-102" r="62" fill="${a}"/>
        <path d="M22 -158 A62 62 0 0 1 22 -46 A54 60 0 0 0 22 -158 Z" fill="#c99a4c" opacity=".24"/>
        <g fill="#d4a759" opacity=".32">
          <ellipse cx="-22" cy="-120" rx="15" ry="12" transform="rotate(-18 -22 -120)"/>
          <ellipse cx="22" cy="-90" rx="17" ry="13" transform="rotate(14 22 -90)"/>
          <circle cx="-10" cy="-74" r="10"/>
          <circle cx="14" cy="-128" r="8"/>
          <circle cx="-34" cy="-94" r="7"/>
          <circle cx="4" cy="-102" r="5.5" opacity=".8"/>
        </g>
        <circle cx="-20" cy="-124" r="24" fill="#fffdf2" opacity=".18"/>`, 64);
    },

    candlestick(bay, item) {
      const a = esc(item.accent || '#f5ebda');
      return wrap(bay, 144, 194, `
        <!-- large right-hand carrying loop, bevelled with three flat brass tones -->
        <path d="M30 -55 C47 -65 67 -57 64 -40 C61 -23 42 -19 31 -30" fill="none" stroke="#67441f" stroke-width="9.4" stroke-linecap="round" opacity=".55"/>
        <path d="M30 -56 C47 -65 67 -57 64 -40 C61 -23 42 -19 31 -30" fill="none" stroke="#c4934c" stroke-width="7.2" stroke-linecap="round"/>
        <path d="M32 -56.6 C47 -63.5 62 -58 64 -46" fill="none" stroke="#eac682" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M34 -57.5 C47 -62 59 -58 62 -49" fill="none" stroke="#fff0c5" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>
        <path d="M61 -27 C66 -24 68 -31 62 -35" fill="none" stroke="#c8974f" stroke-width="4.6" stroke-linecap="round"/>

        <!-- turned foot: broad stepped rings and a baluster stem -->
        <ellipse cx="-3" cy="-4.4" rx="39" ry="6.2" fill="#6c4823"/>
        <path d="M-40 -11 C-38 -5 -23 -2 -3 -2 C17 -2 32 -5 34 -11 Z" fill="#ac7c3e"/>
        <ellipse cx="-3" cy="-11" rx="38" ry="6.3" fill="#dfb46b"/>
        <path d="M-35 -12.5 Q-3 -8 28 -12.5" fill="none" stroke="#f8dfa6" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>
        <ellipse cx="-3" cy="-15" rx="28" ry="4.6" fill="#9c6f36"/>
        <ellipse cx="-4" cy="-19" rx="23" ry="5.2" fill="#d8aa5e"/>
        <path d="M-21 -20 Q-4 -16 15 -20" fill="none" stroke="#f3d38f" stroke-width="1.5" opacity=".8"/>
        <path d="M-17 -20 C-21 -25 -16 -30 -8 -32 H1 C9 -30 14 -25 10 -20 Z" fill="#b98640"/>
        <path d="M-14 -21 C-17 -25 -13 -29 -8 -30" fill="none" stroke="#efd18e" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
        <path d="M2 -31 C8 -29 11 -25 9 -21 L3 -20 C5 -24 4 -28 2 -31 Z" fill="#66431e" opacity=".26"/>
        <ellipse cx="-4" cy="-33" rx="16" ry="4.4" fill="#e4b86d"/>
        <path d="M-16 -33.5 Q-4 -30 9 -33.5" fill="none" stroke="#fff0c2" stroke-width="1.3" opacity=".7"/>
        <ellipse cx="-4" cy="-36" rx="11" ry="3.2" fill="#8f642f" opacity=".6"/>
        <rect x="-10" y="-47" width="12" height="11" rx="2.2" fill="#b98640"/>
        <rect x="-8.5" y="-46" width="3.3" height="9" rx="1.4" fill="#eac781" opacity=".85"/>
        <rect x=".5" y="-46" width="1.8" height="9" fill="#64401c" opacity=".28"/>
        <ellipse cx="-4" cy="-46" rx="15" ry="4.2" fill="#deb168"/>
        <path d="M-16 -46.5 Q-4 -43 8 -46.5" fill="none" stroke="#fbe1a6" stroke-width="1.3" opacity=".7"/>
        <ellipse cx="-4" cy="-49" rx="12" ry="3.1" fill="#865b2a" opacity=".45"/>
        <path d="M-17 -47 C-18 -51 -14 -55 -4 -57 C6 -55 10 -51 9 -47 Z" fill="#bb8943"/>
        <path d="M-14 -48.5 C-15 -51 -12 -54 -8 -55" fill="none" stroke="#efd08b" stroke-width="2.3" stroke-linecap="round" opacity=".8"/>

        <!-- wide scalloped drip pan, warm highlights and beaded rim -->
        <path d="M-49 -63 C-47 -56 -27 -51 -5 -51 C17 -51 36 -56 39 -63 Z" fill="#936931"/>
        <ellipse cx="-5" cy="-63" rx="45" ry="9.5" fill="#9a6e35"/>
        <ellipse cx="-5" cy="-65.6" rx="44" ry="8.8" fill="#e0b66c"/>
        <path d="M-45 -67 C-42 -74 -25 -77 -5 -77.5" fill="none" stroke="#f9e0a5" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
        <ellipse cx="-5" cy="-65.2" rx="34" ry="5.3" fill="#b48642" opacity=".75"/>
        <ellipse cx="-5" cy="-65.2" rx="31" ry="4.6" fill="none" stroke="#f2d494" stroke-width="1.15" opacity=".7"/>
        <g fill="#f6dc9c" stroke="#96703a" stroke-width=".55" stroke-opacity=".55">
          <circle cx="-40" cy="-63" r="1.35"/><circle cx="-31" cy="-60.8" r="1.45"/><circle cx="-20" cy="-59.3" r="1.45"/>
          <circle cx="-8" cy="-58.6" r="1.5"/><circle cx="5" cy="-58.9" r="1.45"/><circle cx="18" cy="-60.3" r="1.45"/>
          <circle cx="29" cy="-62.3" r="1.35"/><circle cx="36" cy="-64.4" r="1.1"/>
        </g>
        <ellipse cx="-30" cy="-66.2" rx="5.4" ry="1.8" fill="#ffd699" opacity=".52"/>
        <ellipse cx="20" cy="-69.2" rx="4.2" ry="1.3" fill="#ffd699" opacity=".35"/>

        <!-- socket cup into which the taper is seated -->
        <path d="M-19 -59 C-21 -64 -15 -69 -4 -70 C7 -69 13 -64 11 -59 Z" fill="#a57638"/>
        <path d="M-16 -61 C-17 -64 -13 -67 -8 -68" fill="none" stroke="#f0cf87" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>
        <ellipse cx="-4" cy="-67.8" rx="16" ry="4.2" fill="#e6bb70"/>
        <ellipse cx="-4" cy="-68.7" rx="12.7" ry="3.2" fill="#82592a"/>

        <!-- ivory taper candle, slightly wider at the foot -->
        <path d="M-13 -140 Q-4 -144 5 -140 L9 -69 Q-4 -64 -17 -69 Z" fill="${a}"/>
        <path d="M-10 -139 C-11 -116 -13 -89 -14.5 -70 L-9 -69 C-8 -91 -6 -117 -5 -139 Z" fill="#ffffff" opacity=".45"/>
        <path d="M0 -141 C1 -117 3 -91 4.5 -67 L9 -69 C7 -94 6 -120 5 -140 Z" fill="#756756" opacity=".25"/>
        <path d="M-8 -133 C-9 -113 -10 -92 -11.5 -76" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".3"/>
        <path d="M2 -132 C3 -112 4 -93 5 -78" fill="none" stroke="#b9a68c" stroke-width="1" stroke-linecap="round" opacity=".45"/>
        <!-- melted rim and wax pool -->
        <path d="M-13.2 -140 C-13 -136 -9 -133.7 -4 -133.2 C1 -133.5 4 -136.2 5.2 -140 C1 -137.5 -9 -137.2 -13.2 -140 Z" fill="#fff7e7" opacity=".8"/>
        <ellipse cx="-4" cy="-140.2" rx="9.6" ry="3.9" fill="#fffaf0"/>
        <ellipse cx="-4" cy="-140.7" rx="6.6" ry="2.4" fill="#ecd9bb" opacity=".8"/>
        <ellipse cx="-4" cy="-140.7" rx="2.3" ry="1.05" fill="#816c55" opacity=".65"/>

        <!-- thick wax drips, with tiny carved shadow edges -->
        <path d="M-12.4 -140.5 C-15.5 -138.5 -17 -132 -15.3 -125.8 C-14.7 -122.8 -11.7 -123 -11.3 -126.3 C-10.7 -132 -10.3 -136.5 -8.2 -139 Z" fill="#fffcF5"/>
        <path d="M-13.4 -135.2 C-14.5 -131 -13.9 -127 -12.8 -124.8" fill="none" stroke="#cbb59a" stroke-width="1.1" stroke-linecap="round" opacity=".6"/>
        <path d="M1.3 -140 C5.1 -138.2 7.1 -132 5.5 -125.2 C4.8 -121.8 1.5 -122 1.3 -126 C1.2 -131.2 -.3 -136.2 -3.3 -139 Z" fill="#fff9ed"/>
        <path d="M3.4 -135.2 C4.2 -131 4 -128 3.3 -125.5" fill="none" stroke="#c8b197" stroke-width="1.05" stroke-linecap="round" opacity=".6"/>
        <path d="M-8.2 -140 C-9.4 -133 -6.8 -127 -7.9 -120 C-8.7 -115.4 -8.1 -112.3 -5.4 -111.6 C-2.8 -112.2 -2.3 -116.2 -3.1 -121 C-4.2 -128 -3.2 -135 -1.5 -139.6 Z" fill="#fffcf4"/>
        <path d="M-6.9 -135 C-7.5 -129 -5.8 -124 -6.4 -118.5" fill="none" stroke="#ccb69c" stroke-width="1.15" stroke-linecap="round" opacity=".55"/>
        <ellipse cx="-5.5" cy="-114.4" rx="1.45" ry="2.4" fill="#fff" opacity=".6"/>
        <ellipse cx="-24" cy="-65.4" rx="3.2" ry="1.3" fill="#fff8e9" opacity=".85"/>
        <ellipse cx="18" cy="-67.6" rx="2.4" ry="1.05" fill="#fff8e9" opacity=".8"/>

        <!-- charred wick and a luminous, layered live flame -->
        <path d="M-4 -142.5 C-4.2 -145 -4.5 -148 -4 -151.3" fill="none" stroke="#3b2a20" stroke-width="2.25" stroke-linecap="round"/>
        <circle cx="-4" cy="-150.5" r="1.3" fill="#ffb74d"/>
        <path class="candle-flame-outer" d="M-4 -146 C-15.5 -151 -17 -165.5 -10 -176.2 C-6.8 -181.5 -5 -185.5 -4 -190 C5.2 -183 11.4 -170 5.8 -159.6 C2.2 -153 -1 -149.8 -4 -146 Z" fill="#ee8328"/>
        <path d="M-9.6 -147 C-7.6 -144.2 -2.3 -144.3 .4 -148.2 C-1.4 -150.6 -7.2 -151 -10.8 -147.6 Z" fill="#6fa9e8"/>
        <path d="M-7.6 -148.2 C-6.2 -146.6 -3 -146.7 -1.5 -148.6 C-3.4 -149.8 -6 -149.6 -7.6 -148.2 Z" fill="#b6d8ff" opacity=".75"/>
        <path class="candle-flame-inner" d="M-4 -148.2 C-12.2 -152.8 -13.5 -164 -7.2 -174 C-4.8 -177.8 -4.2 -181 -4 -184.4 C2.2 -177.4 7.5 -167.2 2.3 -158.2 C-.8 -153.2 -2.2 -150.8 -4 -148.2 Z" fill="#ffb533"/>
        <path class="candle-flame-core" d="M-4 -150.2 C-9.2 -155 -10.2 -163.6 -5 -171.2 C-4 -173.4 -4 -175.3 -4 -176.8 C.5 -171.2 2.7 -164.4 -1 -158 C-2.2 -154.3 -3.2 -152 -4 -150.2 Z" fill="#ffe57a"/>
        <path d="M-4 -152 C-7.3 -156.5 -7.3 -162.7 -4.3 -168.8 C-1 -163.6 .2 -158.2 -2 -154.3 Z" fill="#fffbe0"/>
        <path d="M-4 -158.5 C-5.2 -162.2 -4.8 -165.1 -4 -167.4" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>
      `, 59);
    },

    diffuser(bay, item) {
      const a = esc(item.accent || '#b87a3d');
      return wrap(bay, 178, 188, `
        <!-- 5개 리드 스틱 (자연스러운 부채꼴 길이·각도 변화) -->
        <g stroke="#5e432c" stroke-width="3" stroke-linecap="round">
          <path d="M-6 -96 L-44 -168"/>
          <path d="M-2 -96 L-20 -178"/>
          <path d="M1 -96 L4 -174"/>
          <path d="M4 -96 L28 -176"/>
          <path d="M7 -96 L48 -160"/>
        </g>
        <!-- 황동 병목 칼라 -->
        <rect x="-18" y="-108" width="36" height="18" rx="4" fill="url(#brass)"/>
        <rect x="-20" y="-110" width="40" height="5" rx="2.5" fill="#ebd094"/>
        <!-- 부티크 앰버 아포테카리 유리병 (오일 수위 + 유리 광택) -->
        <path d="M-38 -74 C-38 -88 -26 -92 -18 -92 H18 C26 -92 38 -88 38 -74 V-12 Q38 0 24 0 H-24 Q-38 0 -38 -12 Z" fill="${a}" fill-opacity=".35" stroke="#fff6e0" stroke-opacity=".42" stroke-width="1.8"/>
        <path d="M-34 -64 Q0 -60 34 -64 V-12 Q34 -4 24 -4 H-24 Q-34 -4 -34 -12 Z" fill="${a}" opacity=".85"/>
        <path d="M-28 -78 V-14" stroke="#fff8eb" stroke-opacity=".34" stroke-width="4" stroke-linecap="round"/>
        <!-- 미니멀 프레임 크림 라벨 -->
        <rect x="-24" y="-60" width="48" height="38" rx="3" fill="#faf2e2"/>
        <rect x="-21" y="-57" width="42" height="32" rx="1.8" fill="none" stroke="#cdbba0" stroke-width="1"/>
        <path d="M-13 -45 H13 M-9 -37 H9" stroke="#5c4d40" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>`, 58);
    },

    incense(bay, item) {
      const a = esc(item.accent || '#a67b56');
      return wrap(bay, 218, 156, `
        <!-- 피어오르는 은은한 향 연기 -->
        <g class="steam" fill="none" stroke="#fffaf0" stroke-width="2.6" stroke-linecap="round">
          <path d="M56 -86 Q44 -108 58 -126 T52 -152"/>
          <path d="M62 -90 Q72 -110 60 -128 T66 -148" opacity=".62"/>
        </g>
        <!-- 은은한 잿불 글로우 -->
        <circle cx="55" cy="-81" r="11" fill="#ff9452" opacity=".2"/>
        <!-- 인센스 스틱 & 잿불 -->
        <path d="M-46 -22 L54 -80" stroke="#7d5d46" stroke-width="3.8" stroke-linecap="round"/>
        <path d="M-44 -23 L48 -76" stroke="#b69274" stroke-opacity=".45" stroke-width="1.2" stroke-linecap="round"/>
        <circle cx="55" cy="-81" r="4.2" fill="#f07e4a"/>
        <circle cx="55" cy="-81" r="2" fill="#ffe6a3"/>
        <!-- 황동 구슬 홀더 -->
        <circle cx="-48" cy="-21" r="8.5" fill="url(#brass)" stroke="#6e4f28" stroke-width="1"/>
        <circle cx="-50.5" cy="-23.5" r="2.5" fill="#fff3cc" opacity=".7"/>
        <!-- 나뭇잎형 도자기·우드 재받이 트레이 (어두운 책장에서도 또렷한 림) -->
        <path d="M-90 -20 C-66 -12 -32 -10 0 -10 C32 -10 66 -12 90 -20 L80 -2 Q0 2 -80 -2 Z" fill="${a}"/>
        <path d="M-90 -20 C-66 -12 -32 -10 0 -10 C32 -10 66 -12 90 -20 L86 -15 C64 -7 32 -5 0 -5 C-32 -5 -64 -7 -86 -15 Z" fill="#fff2dc" opacity=".32"/>
        <path d="M-84 -6 Q0 -1 84 -6 L80 -2 Q0 2 -80 -2 Z" fill="#2e1b10" opacity=".4"/>
        <!-- 트레이 상단 오목한 홈 & 고운 재 -->
        <ellipse cx="0" cy="-19" rx="84" ry="8.5" fill="#d9c6aa" stroke="#fff6e6" stroke-opacity=".42" stroke-width="1.2"/>
        <ellipse cx="0" cy="-18.5" rx="74" ry="5.5" fill="#5e4330" opacity=".68"/>
        <ellipse cx="26" cy="-18.5" rx="22" ry="2.2" fill="#cfc7bc" opacity=".5"/>
        <circle cx="34" cy="-18" r="1.4" fill="#e8e2d9" opacity=".65"/>
        <circle cx="18" cy="-19" r="1.1" fill="#e8e2d9" opacity=".55"/>`, 88);
    },

    bust(bay, item) {
      const a = esc(item.accent || '#efe7d8');
      const curls = [
        [-22, -180, 7, 1], [-12, -185.5, 6.8, 0], [-2, -187.5, 6.8, 2], [8, -187, 6.8, 1],
        [18, -183.5, 7, 0], [26, -176, 6.8, 3], [-29, -171, 6.4, 2], [-18, -176.5, 6.5, 1],
        [-8, -180.5, 6.1, 3], [3, -181, 6.3, 0], [14, -178.5, 6.5, 2], [24, -169, 6.7, 1],
        [-30, -162.5, 5.6, 1], [-21, -168, 4.9, 0], [-12, -171.5, 4.7, 2], [-2, -173.5, 4.5, 3],
        [8, -173, 4.6, 1], [17, -169, 4.8, 0], [25, -162, 5.8, 2], [30, -155.5, 4.9, 1],
        [26.5, -149.5, 4.3, 3], [-27.5, -154.5, 4.7, 0], [-23, -148, 3.5, 1], [24, -145, 3.5, 2],
        [-33, -165.5, 3.8, 0], [33, -159, 3.7, 2], [-16, -182, 4.3, 3], [10, -184, 4.5, 2],
        [-9, -176.3, 3.4, 1], [5, -176, 3.5, 0], [20, -175, 3.7, 3], [-1, -168.6, 3.3, 2]
      ];
      const curlMarkup = curls.map(([x, y, r, tone]) => {
        const c = ['#eae2d6', '#d8cebf', '#e2d9cc', '#cfc5b5'][tone];
        return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><path d="M${f(x - r * .52)} ${f(y + r * .12)} q${f(r * .38)} ${f(r * .6)} ${f(r * .95)} ${f(r * .02)}" fill="none" stroke="#887a69" stroke-width="1.15" stroke-opacity=".5" stroke-linecap="round"/><path d="M${f(x - r * .56)} ${f(y - r * .34)} q${f(r * .25)} ${f(-r * .5)} ${f(r * .8)} ${f(-r * .34)}" fill="none" stroke="#fffaf2" stroke-width="1.05" stroke-opacity=".48" stroke-linecap="round"/>`;
      }).join('');
      return wrap(bay, 166, 196, `
        <!-- classical turned marble socle (round pedestal with concave waist) -->
        <ellipse cx="0" cy="-1.2" rx="44" ry="4" fill="#17110c" opacity=".34"/>
        <!-- lower stepped base -->
        <path d="M-44 -9 L-40 -14 H40 L44 -9 Z" fill="#dfd7c9"/>
        <rect x="-44" y="-9" width="88" height="9" rx="2.2" fill="#b9ad9c"/>
        <path d="M-42 -7.4 H42" stroke="#f5efe4" stroke-opacity=".55" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M-44 -3 Q0 0 44 -3 V0 H-44 Z" fill="#483c30" opacity=".24"/>
        <!-- turned concave marble stem -->
        <path d="M-34 -14 C-24 -18 -19 -24 -18 -32 H18 C19 -24 24 -18 34 -14 Z" fill="#d4c9b8"/>
        <path d="M5 -32 C6 -24 12 -18 22 -14 H34 C24 -18 19 -24 18 -32 Z" fill="#776a5b" opacity=".28"/>
        <path d="M-24 -16 C-18 -20 -15 -25 -14 -30" fill="none" stroke="#fffbf2" stroke-opacity=".68" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M-34 -14 Q0 -11 34 -14" fill="none" stroke="#6d5f50" stroke-opacity=".35" stroke-width="1.4"/>
        <!-- upper socle collar ring -->
        <rect x="-24" y="-38" width="48" height="6.5" rx="3.2" fill="#dfd6c8" stroke="#9e907e" stroke-opacity=".45" stroke-width=".9"/>
        <path d="M-20 -36.5 H8" stroke="#fffdf8" stroke-opacity=".72" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M6 -38 H21 Q24 -38 24 -34.8 Q24 -31.5 21 -31.5 H6 Z" fill="#7a6d5e" opacity=".22"/>

        <!-- sculpted classical Greco-Roman bust torso (clean tapered shoulders & restrained toga drapery) -->
        <path d="M-19 -106 C-28 -103 -42 -98 -51 -90 C-56 -85 -57 -74 -53 -64 C-47 -52 -32 -42 -18 -37 Q0 -33 18 -37 C32 -42 47 -52 53 -64 C57 -74 56 -85 51 -90 C42 -98 28 -103 19 -106 Z" fill="${a}"/>
        <!-- right-side sculptural shadow volume -->
        <path d="M18 -105 C28 -102 42 -97 51 -90 C56 -85 57 -74 53 -64 C47 -52 32 -42 18 -37 L6 -35 C22 -44 35 -57 38 -72 C40 -85 33 -97 18 -105 Z" fill="#776a5b" opacity=".26"/>
        <!-- carved bottom-edge bevel & contact shadow onto socle -->
        <path d="M-47 -57 C-38 -45 -22 -37 0 -35 C22 -37 38 -45 47 -57 C38 -48 22 -41 0 -39 C-22 -41 -38 -48 -47 -57 Z" fill="#6b5d4e" opacity=".24"/>
        <!-- subtle anatomical collarbone & chest relief -->
        <path d="M-32 -95 C-22 -91 -10 -91 -4 -95 M4 -95 C10 -91 22 -91 32 -95" fill="none" stroke="#8c7e6d" stroke-opacity=".42" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M-30 -96.5 C-20 -93 -10 -93 -5 -96.5" fill="none" stroke="#fffdf7" stroke-opacity=".65" stroke-width="1.5" stroke-linecap="round"/>
        <!-- refined diagonal toga sash (clean architectural folds, never bloated) -->
        <path d="M-49 -88 C-34 -80 -14 -72 10 -64 C24 -59 38 -56 49 -59 C46 -52 36 -44 22 -39 C4 -45 -18 -54 -36 -66 C-45 -72 -50 -80 -49 -88 Z" fill="#f7f2e8" opacity=".68"/>
        <path d="M-49 -87 C-33 -78 -12 -69 13 -61 C26 -57 39 -54 48 -57" fill="none" stroke="#766858" stroke-opacity=".46" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M-48 -85.2 C-32 -76.2 -11 -67.2 14 -59.2 C26 -55.2 38 -52.5 47 -55.5" fill="none" stroke="#fffdf8" stroke-opacity=".75" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M-51 -75 C-36 -65 -16 -56 8 -48 C19 -44 29 -42 38 -44" fill="none" stroke="#7a6c5c" stroke-opacity=".38" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M-50 -73.4 C-35 -63.4 -15 -54.4 9 -46.4" fill="none" stroke="#fffdf8" stroke-opacity=".55" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M-46 -62 C-33 -52 -17 -45 2 -40" fill="none" stroke="#857766" stroke-opacity=".34" stroke-width="1.9" stroke-linecap="round"/>
        <!-- crisp upper-left shoulder specular rim -->
        <path d="M-49 -89 C-40 -97 -28 -102 -19 -105" fill="none" stroke="#fffdf8" stroke-opacity=".72" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M-53 -82 C-55 -74 -53 -65 -48 -58" fill="none" stroke="#fffaf2" stroke-opacity=".5" stroke-width="1.8" stroke-linecap="round"/>
        <!-- delicate carved shoulder clasp (small proportional fibula) -->
        <circle cx="-35" cy="-91" r="4.4" fill="#dcd2c4" stroke="#8e8070" stroke-width="1.1"/>
        <circle cx="-35" cy="-91" r="2.2" fill="none" stroke="#fffdf7" stroke-width=".9" opacity=".8"/>

        <!-- thick neck, lit from the upper left -->
        <path d="M-18 -131 C-18 -121 -21 -111 -30 -105 L-31 -98 C-18 -93 18 -93 31 -98 L30 -105 C21 -111 18 -121 18 -131 Z" fill="#d5cabb"/>
        <path d="M-15 -127 C-15 -118 -18 -110 -24 -104 L-16 -103 C-10 -110 -8 -118 -8 -127 Z" fill="#fbf5eb" opacity=".72"/>
        <path d="M9 -129 C10 -118 13 -110 23 -104 L30 -104 C22 -112 19 -120 18 -131 Z" fill="#7a6d5f" opacity=".28"/>
        <path d="M-29 -104 Q0 -94 29 -104" fill="none" stroke="#6a5d4f" stroke-width="2.8" stroke-linecap="round" opacity=".42"/>
        <path d="M-13 -114 C-6 -109 6 -109 13 -114" fill="none" stroke="#6d5f51" stroke-width="2.4" stroke-linecap="round" opacity=".25"/>

        <!-- ears tucked under the short curls -->
        <path d="M-26 -155 C-32 -160 -37 -155 -36 -147 C-36 -140 -32 -134 -27 -132 C-26 -139 -25 -147 -26 -155 Z" fill="#d7ccbd"/>
        <path d="M-31 -153 C-34 -150 -33 -143 -29 -138" fill="none" stroke="#9f9181" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M-29 -149 C-31 -146 -30 -142 -28 -141" fill="none" stroke="#fffaf2" stroke-width="1.2" stroke-linecap="round" opacity=".6"/>
        <path d="M26 -155 C32 -160 37 -155 36 -147 C36 -140 32 -134 27 -132 C26 -139 25 -147 26 -155 Z" fill="#c9beaf"/>
        <path d="M31 -153 C34 -150 33 -143 29 -138" fill="none" stroke="#918372" stroke-width="1.7" stroke-linecap="round"/>

        <!-- strongly modelled marble face with balanced classical proportions and a square jaw -->
        <path d="M-23 -173 C-26 -163 -27 -153 -26 -143 C-25 -134 -24 -128 -19 -122 C-14 -117 -7 -113 0 -112 C7 -113 14 -117 19 -122 C24 -128 25 -134 26 -143 C27 -153 26 -163 23 -173 C18 -178 -18 -178 -23 -173 Z" fill="${a}"/>
        <path d="M3 -175 C12 -170 19 -161 21 -150 C22 -141 23 -132 18 -124 C15 -120 10 -116 6 -113 C13 -119 15 -128 15 -137 C15 -148 12 -160 8 -167 Z" fill="#7d7061" opacity=".26"/>
        <path d="M-18 -168 C-12 -174 -3 -175 3 -173" fill="none" stroke="#fffdf7" stroke-width="4.4" stroke-linecap="round" opacity=".58"/>
        <path d="M-20 -145 C-19 -138 -17 -132 -18 -126" fill="none" stroke="#fffaf2" stroke-width="5" stroke-linecap="round" opacity=".3"/>
        <path d="M17 -145 C22 -139 22 -130 18 -123 C15 -127 14 -138 17 -145 Z" fill="#706354" opacity=".23"/>
        <path d="M-20 -128 C-23 -125 -23 -120 -20 -117 M20 -128 C23 -125 23 -120 20 -117" fill="none" stroke="#8d7f6f" stroke-width="1.6" stroke-linecap="round" opacity=".45"/>

        <!-- deep-set eyes beneath a heavy, level brow ridge -->
        <path d="M-22 -151 C-18 -155.5 -10 -156.5 -4 -152.5 C-7 -147.5 -14 -145.5 -21 -147.5 Z" fill="#766859" opacity=".44"/>
        <path d="M4 -152.5 C10 -156.5 18 -155.5 22 -151 C21 -147 14 -145.5 7 -147.5 Z" fill="#6e6052" opacity=".48"/>
        <path d="M-22 -156.4 C-17 -159 -10 -158.4 -3.4 -155.3 M3.4 -155.3 C10 -158.4 17 -159 22 -156.4" fill="none" stroke="#fffaf2" stroke-width="2.8" stroke-linecap="round" opacity=".66"/>
        <path d="M-21 -149.5 C-17 -152.6 -9 -152.6 -5 -149.5 C-9 -147.5 -15 -146.5 -19 -147.5 Z" fill="#f2ebdf" opacity=".62"/>
        <path d="M-22 -149.5 C-17 -153.6 -8 -153.7 -4 -149.6" fill="none" stroke="#6f6153" stroke-width="1.85" stroke-linecap="round" opacity=".86"/>
        <path d="M-18 -146.7 C-14 -144.8 -8 -145.6 -5 -148.5" fill="none" stroke="#9d8f7f" stroke-width="1.1" stroke-linecap="round" opacity=".72"/>
        <circle cx="-13" cy="-149" r="1.12" fill="#827465" opacity=".48"/>
        <path d="M4 -149.5 C8 -152.6 16 -152.6 20 -149.5 C16 -147.5 10 -146.5 6 -147.5 Z" fill="#eee6da" opacity=".58"/>
        <path d="M4 -149.6 C8 -153.7 17 -153.6 21 -149.6" fill="none" stroke="#6a5c4e" stroke-width="1.85" stroke-linecap="round" opacity=".88"/>
        <path d="M6 -146.7 C10 -144.8 16 -145.6 19 -148.5" fill="none" stroke="#938575" stroke-width="1.1" stroke-linecap="round" opacity=".74"/>
        <circle cx="13" cy="-149" r="1.12" fill="#7e7061" opacity=".5"/>
        <path d="M-22 -154.3 C-16 -156.8 -9 -156.2 -3.4 -153.6 M3.4 -153.6 C9 -156.2 16 -156.8 22 -154.3" fill="none" stroke="#77695a" stroke-width="2.35" stroke-linecap="round" opacity=".56"/>
        <path d="M-1.9 -157.6 C-2.6 -155.6 -2.4 -153.8 -1.2 -152.6 M1.9 -157.6 C2.6 -155.6 2.4 -153.8 1.3 -152.6" fill="none" stroke="#958777" stroke-width="1.1" stroke-linecap="round" opacity=".5"/>

        <!-- straight classical nose, carved nostril wings and tip highlight -->
        <path d="M-3.5 -152.5 C-4.5 -146 -5.5 -138.5 -8.5 -131.5 C-10 -128.2 -6 -126.5 -2 -126.5 C1.5 -126.5 5.5 -127.5 8.5 -130.7 C5.5 -138 4.5 -146 4 -152.5 Z" fill="#fffaf2" opacity=".66"/>
        <path d="M4 -152.5 C5 -145.5 5.5 -138.5 8.5 -130.7 C10 -128.2 8 -126.5 6 -126.5 C3 -128.5 2 -133.5 1 -139.5 C0 -145 0 -149.5 .5 -152.5 Z" fill="#736556" opacity=".34"/>
        <path d="M-5.1 -148.8 C-6 -143.2 -7.2 -137.2 -9.3 -132.3" fill="none" stroke="#9c8e7e" stroke-width="1.55" stroke-linecap="round" opacity=".52"/>
        <path d="M-9.5 -130 C-12 -129 -11 -126.4 -8 -126.5 C-6.5 -127.1 -6.2 -129.2 -7.3 -130 Z" fill="#968878" opacity=".64"/>
        <path d="M9.5 -130 C12 -129 11 -126.4 8 -126.5 C6.5 -127.1 6.2 -129.2 7.3 -130 Z" fill="#897b6b" opacity=".7"/>
        <path d="M-7.4 -128 Q-5.2 -126.3 -3.2 -127 M3.2 -127 Q5.2 -126.3 7.4 -128" fill="none" stroke="#695b4d" stroke-width="1.45" stroke-linecap="round" opacity=".74"/>
        <ellipse cx="-1.8" cy="-130.8" rx="2.2" ry="1.5" fill="#fff" opacity=".54"/>

        <!-- firm mouth, carved philtrum and a cleft chin -->
        <path d="M0 -126.1 V-123.2" stroke="#958777" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>
        <path d="M-12.5 -122.7 C-8.5 -125 -4 -124.9 -1 -122.8 C1.2 -124.9 5.5 -125 10.5 -122.7 C9.2 -120.5 5.5 -120.2 1 -120.5 C-3.2 -120.2 -7.3 -120.2 -12.5 -122.7 Z" fill="#a69887" opacity=".58"/>
        <path d="M-13 -122.4 C-8 -124.4 -1.5 -123.9 0 -122.4 C2 -123.9 7.2 -124.1 12.5 -121.2" fill="none" stroke="#6d5f50" stroke-width="1.55" stroke-linecap="round" opacity=".82"/>
        <path d="M-9.5 -121.8 C-4.5 -119.8 4.8 -119.8 9.8 -121.8 C6.5 -117.8 2.8 -117.2 0 -117.3 C-3 -117.2 -6.6 -118.2 -9.5 -121.8 Z" fill="#faf3e9" opacity=".7"/>
        <path d="M-7.5 -116.9 Q0 -115.2 8 -117.2" fill="none" stroke="#7c6b5a" stroke-width="1.45" stroke-linecap="round" opacity=".48"/>
        <path d="M0 -116.3 V-114.3" stroke="#918373" stroke-width="1.25" stroke-linecap="round" opacity=".38"/>

        <!-- short curly hair cap: irregular overlapping carved curls, receding at the temples -->
        <path d="M-27 -164 C-34 -174 -31 -184 -22 -189 C-12 -195 11 -195 22 -189 C34 -183 35 -171 30 -161 L25 -148 L19 -154 C18 -162 14 -168 7 -171 C0 -174 -8 -173 -15 -169 C-20 -166 -22 -158 -23 -151 L-28 -151 Z" fill="#bdb1a0"/>
        ${curlMarkup}
        <path d="M-25 -186 Q-11 -194 4 -192" fill="none" stroke="#fffdf8" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>

        <!-- shadow where the bust meets the socle -->
        <path d="M-31 -38 Q0 -34 31 -38" fill="none" stroke="#4f4134" stroke-width="3" stroke-linecap="round" opacity=".24"/>
      `, 61);
    },

    mirror(bay, item) {
      const a = esc(item.accent || '#b58d54');
      return wrap(bay, 174, 188, `
        <!-- 계단식 황동 받침대 -->
        <ellipse cx="0" cy="-5" rx="44" ry="8" fill="#8f6a38"/>
        <ellipse cx="0" cy="-8" rx="40" ry="6.5" fill="url(#brass)"/>
        <rect x="-6" y="-26" width="12" height="20" rx="2" fill="url(#brass)"/>
        <!-- 아치형 황동 요크 & 양쪽 회전 노브 -->
        <path d="M-50 -104 V-42 Q-50 -20 -26 -20 H26 Q50 -20 50 -42 V-104" fill="none" stroke="url(#brass)" stroke-width="5.5" stroke-linecap="round"/>
        <circle cx="-50" cy="-102" r="6" fill="url(#brass)" stroke="#6b4b22" stroke-width="1.2"/>
        <circle cx="50" cy="-102" r="6" fill="url(#brass)" stroke="#6b4b22" stroke-width="1.2"/>
        <!-- 이중 베벨 황동 타원 거울 프레임 & 광택 유리 -->
        <ellipse cx="0" cy="-104" rx="44" ry="64" fill="url(#brass)"/>
        <ellipse cx="0" cy="-104" rx="37" ry="57" fill="#c9dee5" stroke="#8f6a38" stroke-width="1.8"/>
        <ellipse cx="0" cy="-104" rx="34" ry="54" fill="#d9eaf0" opacity=".45"/>
        <!-- 대각선 유리 반사광 2줄기 -->
        <path d="M-24 -146 L-6 -152 L-22 -64 L-34 -74 Z" fill="#ffffff" opacity=".46"/>
        <path d="M4 -150 L12 -146 L-4 -64 L-12 -68 Z" fill="#ffffff" opacity=".24"/>`, 58);
    },

    armillary(bay, item) {
      const a = esc(item.accent || '#d9b36c');
      const ring = (cx, cy, rx, ry, rot, w, col, dk, hi) => [
        `<g transform="translate(${cx} ${cy}) rotate(${rot})">` +
          `<ellipse rx="${rx}" ry="${ry}" fill="none" stroke="#573b20" stroke-opacity=".55" stroke-width="${(w + 1.5).toFixed(2)}"/>` +
          `<ellipse rx="${rx}" ry="${ry}" fill="none" stroke="${dk}" stroke-width="${w}"/>` +
        `</g>`,
        `<g transform="translate(${cx} ${cy}) rotate(${rot})">` +
          `<path d="M${rx} 0 A${rx} ${ry} 0 0 1 -${rx} 0" fill="none" stroke="#573b20" stroke-opacity=".55" stroke-width="${(w + 1.5).toFixed(2)}" stroke-linecap="round"/>` +
          `<path d="M${rx} 0 A${rx} ${ry} 0 0 1 -${rx} 0" fill="none" stroke="${col}" stroke-width="${w}"/>` +
          `<path d="M${rx} 0 A${rx} ${ry} 0 0 1 -${rx} 0" fill="none" stroke="${hi}" stroke-width="${(w * .42).toFixed(2)}" transform="translate(0 ${(-w * .2).toFixed(2)})" opacity=".85"/>` +
          `<path d="M${(rx * .97).toFixed(2)} ${(ry * .12).toFixed(2)} A${rx} ${ry} 0 0 1 ${(-rx * .97).toFixed(2)} ${(ry * .12).toFixed(2)}" fill="none" stroke="#fff2cd" stroke-opacity=".55" stroke-width="${Math.max(.8, w * .16).toFixed(2)}" transform="translate(0 ${(-w * .34).toFixed(2)})"/>` +
        `</g>`
      ];
      let ringTicks = '';
      for (let i = 0; i < 72; i++) {
        const g = i * 5 * Math.PI / 180, major = i % 6 === 0, mid = i % 2 === 0;
        const r1 = major ? 60.7 : mid ? 62.1 : 63.7, r2 = 66.35;
        ringTicks += `<path d="M${(Math.sin(g) * r1).toFixed(2)} ${(-Math.cos(g) * r1).toFixed(2)} L${(Math.sin(g) * r2).toFixed(2)} ${(-Math.cos(g) * r2).toFixed(2)}" stroke-opacity="${major ? '.82' : mid ? '.6' : '.42'}" stroke-width="${major ? 1.2 : mid ? '.85' : '.65'}"/>`;
      }
      const equator = ring(0, -114, 57, 19, 22, 4.9, '#c3954f', '#7e592d', '#e2b970');
      const ecliptic = ring(0, -114, 57, 26, -38, 4.3, '#cda05a', '#876034', '#eccb86');
      const horizon = ring(0, -114, 59, 14.5, 0, 5, '#c19350', '#7c572b', '#e3bb72');
      const colure = ring(0, -114, 20, 56, -20, 3.2, '#b48742', '#755126', '#dab26a');
      const tropicN = ring(8.62, -135.33, 52.15, 17.38, 22, 3.3, '#b98c47', '#775429', '#ddb56c');
      const tropicS = ring(-8.62, -92.67, 52.15, 17.38, 22, 3.3, '#b98c47', '#775429', '#ddb56c');
      return wrap(bay, 148, 190, `
        <!-- 받침대 접지 그림자 -->
        <ellipse cx="0" cy="1" rx="39" ry="5.4" fill="#080401" opacity=".5"/>
        <ellipse cx="0" cy="-4" rx="35" ry="3.2" fill="#050301" opacity=".4"/>
        <!-- 원형 받침 -->
        <path d="M-36 -9 A36 9 0 0 0 36 -9 L36 -4 A36 9 0 0 1 -36 -4 Z" fill="#855e33"/>
        <ellipse cx="0" cy="-9" rx="36" ry="9" fill="#c59a57" stroke="#6c4a27" stroke-width="1"/>
        <path d="M-33 -13.4 A36 9 0 0 1 -9 -17.5" fill="none" stroke="#f4dda3" stroke-opacity=".8" stroke-width="1.8" stroke-linecap="round"/>
        <ellipse cx="0" cy="-12.5" rx="28" ry="6.6" fill="#a17439"/>
        <ellipse cx="0" cy="-15" rx="26" ry="6" fill="#d2a762"/>
        <ellipse cx="0" cy="-15" rx="26" ry="6" fill="none" stroke="#8f6a3b" stroke-opacity=".6" stroke-width=".8"/>
        <!-- 턴드 꽃병 몸체 -->
        <path d="M-25 -15 C-20 -20 -13 -21 -11.5 -27 C-10.5 -31 -12 -33 -13 -36 H13 C12 -33 10.5 -31 11.5 -27 C13 -21 20 -20 25 -15 Z" fill="#c19352"/>
        <path d="M4 -15 C5.5 -19.5 11 -22 13 -27.5 C14 -31 12.5 -34 13.2 -36 H13 C12 -33 10.5 -31 11.5 -27 C13 -21 20 -20 25 -15 Z" fill="#6b4a28" opacity=".24"/>
        <path d="M-19.5 -18.5 C-14 -22 -9.5 -23 -8 -28 C-7.6 -30.5 -8.6 -32.5 -9.3 -34.5" fill="none" stroke="#f6e0a7" stroke-opacity=".75" stroke-width="2" stroke-linecap="round"/>
        <path d="M-24 -18.5 Q0 -13.6 24 -18.5" fill="none" stroke="#f0d28f" stroke-opacity=".5" stroke-width="1"/>
        <path d="M-16.5 -33 Q0 -30.2 16.5 -33" fill="none" stroke="#8f6634" stroke-opacity=".45" stroke-width="1.1"/>
        <!-- 칼라 & 기둥 -->
        <rect x="-15.5" y="-40.2" width="31" height="6.2" rx="3.1" fill="#d2a760" stroke="#7a562f" stroke-opacity=".6" stroke-width=".8"/>
        <rect x="-12" y="-39.3" width="14" height="1.6" rx=".8" fill="#fff0c4" opacity=".65"/>
        <ellipse cx="0" cy="-40.2" rx="15.5" ry="4" fill="#e6c27e"/>
        <path d="M-6 -40 C-6 -44 -4.4 -45.5 -4.2 -48 C-4 -50 -5 -52 -5.5 -54 H5.5 C5 -52 4 -50 4.2 -48 C4.4 -45.5 6 -44 6 -40 Z" fill="#b88846"/>
        <path d="M1.4 -40 C1.6 -44 1.6 -48 1.6 -54 H5.5 C5 -52 4 -50 4.2 -48 C4.4 -45.5 6 -44 6 -40 Z" fill="#5f3f1f" opacity=".3"/>
        <path d="M-3.8 -42 V-51" stroke="#f6dea0" stroke-opacity=".65" stroke-width="1.2" stroke-linecap="round"/>
        <ellipse cx="0" cy="-47.5" rx="8.2" ry="5.6" fill="#c99c57"/>
        <path d="M-6 -50 A8.2 5.6 0 0 1 2 -52.7" fill="none" stroke="#f8e3ae" stroke-opacity=".75" stroke-width="1.3" stroke-linecap="round"/>
        <ellipse cx="0" cy="-53.6" rx="13" ry="4.1" fill="#c99c57" stroke="#76522c" stroke-opacity=".55" stroke-width=".8"/>
        <ellipse cx="0" cy="-54.3" rx="12.4" ry="3.4" fill="#dfb772"/>
        <!-- 바깥 자오선 링 -->
        <circle cx="0" cy="-114" r="63.2" fill="none" stroke="#573b20" stroke-opacity=".55" stroke-width="9.2"/>
        <circle cx="0" cy="-114" r="63.2" fill="none" stroke="#bd9050" stroke-width="7.6"/>
        <path d="M63.2 -114 A63.2 63.2 0 0 1 -63.2 -114" fill="none" stroke="#d9b16c" stroke-width="7.6"/>
        <path d="M63.2 -114 A63.2 63.2 0 0 1 -63.2 -114" fill="none" stroke="#f6dfa5" stroke-opacity=".55" stroke-width="1.5" transform="translate(0 -1.4)"/>
        <path d="M-62.7 -121.2 A63.2 63.2 0 0 1 -12.6 -176" fill="none" stroke="#f4dda2" stroke-opacity=".6" stroke-width="1.5" stroke-linecap="round"/>
        <g transform="translate(0 -114)" fill="none" stroke="#5a3d20">${ringTicks}</g>
        <!-- 안쪽 링의 뒤쪽 반원 -->
        ${colure[0]}
        ${tropicN[0]}
        ${tropicS[0]}
        ${ecliptic[0]}
        ${equator[0]}
        ${horizon[0]}
        <!-- 극축 -->
        <path d="M-25.1 -51.7 L25.1 -176.3" stroke="#6a4927" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M-25.5 -53 L24.7 -177.5" stroke="#e6c17b" stroke-opacity=".8" stroke-width="1.2" stroke-linecap="round"/>
        <circle cx="25.1" cy="-176.3" r="4.1" fill="#d8af68" stroke="#6a4927" stroke-width="1"/>
        <circle cx="23.9" cy="-177.6" r="1.3" fill="#fff2c8" opacity=".8"/>
        <circle cx="-25.1" cy="-51.7" r="4.1" fill="#c79a56" stroke="#6a4927" stroke-width="1"/>
        <circle cx="-26.3" cy="-53" r="1.3" fill="#fff2c8" opacity=".6"/>
        <!-- 중심 지구본 -->
        <circle cx="0" cy="-114" r="13.5" fill="#2c4a55" stroke="#1a3039" stroke-width="1"/>
        <path d="M-10.8 -121.5 A13.5 13.5 0 0 1 3 -127.4 A12.4 12.4 0 0 0 -7 -117.4 Z" fill="#fff" opacity=".26"/>
        <path d="M6.5 -124.2 A13.5 13.5 0 0 1 13.2 -112.4 A12.4 12.4 0 0 0 6.2 -122.2 Z" fill="#06161b" opacity=".45"/>
        <path d="M-7.3 -120 C-5 -122.2 -2 -120.6 0 -122.5 C2.5 -123.4 4.5 -121.4 4 -119 C3 -117 0.5 -118 -1 -116.5 C-3 -115.5 -2 -113.5 -4.5 -112.5 C-6.5 -114 -8 -116.5 -7.3 -120 Z" fill="#d3ae69" opacity=".55"/>
        <ellipse rx="6.2" ry="13.2" cx="0" cy="-114" fill="none" stroke="#e2bd7c" stroke-opacity=".55" stroke-width=".9"/>
        <ellipse rx="12.8" ry="4.2" cx="0" cy="-114" fill="none" stroke="#e2bd7c" stroke-opacity=".55" stroke-width=".9"/>
        <ellipse cx="-4.4" cy="-119.8" rx="2.6" ry="1.8" fill="#fff" opacity=".48"/>
        <!-- 안쪽 링의 앞쪽 반원 -->
        ${ecliptic[1]}
        ${equator[1]}
        ${colure[1]}
        ${tropicS[1]}
        ${tropicN[1]}
        ${horizon[1]}
        <!-- 상단 인덱스 브래킷 -->
        <path d="M-8 -178.6 L-4.2 -182.8 H4.2 L8 -178.6 Z" fill="#d5aa62" stroke="#6c4a27" stroke-width=".8"/>
        <path d="M-4 -181.9 H4" stroke="#fff0c2" stroke-opacity=".7" stroke-width="1.2" stroke-linecap="round"/>`, 62);
    },

    trophy(bay, item) {
      const a = esc(item.accent || '#e2bc6b');
      return wrap(bay, 180, 188, `
        <!-- 2단 월넛 우드 받침대 + 각인 황동 명판 -->
        <rect x="-44" y="-14" width="88" height="14" rx="3" fill="#472e1e"/>
        <rect x="-36" y="-30" width="72" height="16" rx="3" fill="#5e3e29"/>
        <rect x="-24" y="-25" width="48" height="9" rx="1.8" fill="url(#brass)"/>
        <path d="M-14 -20.5 H14" stroke="#5e4322" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round"/>
        <!-- 조각된 기둥 & 받침 링 -->
        <ellipse cx="0" cy="-32" rx="22" ry="5" fill="url(#brass)"/>
        <path d="M-12 -32 L-7 -64 H7 L12 -32 Z" fill="url(#brass)"/>
        <ellipse cx="0" cy="-64" rx="16" ry="5" fill="#ebd094"/>
        <!-- 우아한 양쪽 손잡이 -->
        <path d="M-40 -146 C-70 -148 -72 -102 -36 -96 M40 -146 C70 -148 72 -102 36 -96" fill="none" stroke="url(#brass)" stroke-width="7" stroke-linecap="round"/>
        <!-- 입체 골드 챌리스 컵 (하이라이트 + 음영 + 장식 띠) -->
        <path d="M-44 -158 H44 C44 -100 28 -64 0 -64 C-28 -64 -44 -100 -44 -158 Z" fill="${a}"/>
        <path d="M12 -158 H44 C44 -100 28 -64 0 -64 C16 -76 22 -112 12 -158 Z" fill="#9c7026" opacity=".28"/>
        <path d="M-30 -148 C-30 -116 -22 -90 -10 -76" fill="none" stroke="#fffaf0" stroke-opacity=".48" stroke-width="6" stroke-linecap="round"/>
        <rect x="-46" y="-162" width="92" height="8" rx="4" fill="#f3dca0"/>
        <path d="M-40 -138 H40" stroke="#b5883b" stroke-opacity=".45" stroke-width="2.5"/>`, 60);
    },

    /* ── 7. 반려 · 컬렉션 (13종) ───────────────────────────────────────── */
    tuxedocat(bay, item) {
      const a = esc(item.accent || '#242c36');
      return wrap(bay, 166, 194, `
        <!-- 꼬리: 몸 뒤에서 오른쪽으로 크게 말려 올라가 흰 끝이 안쪽으로 감김 -->
        <path d="M30 -22 C55 -16 79 -31 78 -56 C77 -78 63 -94 47 -87 C37 -82 37 -67 47 -61 C52 -58 58 -62 60 -68" fill="none" stroke="${a}" stroke-width="16.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M48 -86 C37 -81 37 -66 47 -60 C52 -58 58 -62 60 -68" fill="none" stroke="#f4efe5" stroke-width="11.6" stroke-linecap="round"/>
        <path d="M48 -26 C62 -22 74 -33 75 -48" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M55 -78 C59 -83 65 -83 69 -79" fill="none" stroke="#07090c" stroke-opacity=".22" stroke-width="2.2" stroke-linecap="round"/>

        <!-- 앉은 몸통: 어깨에서 골반으로 퍼지는 부드러운 실루엣 -->
        <path d="M-31 -103 C-40 -86 -43 -62 -47 -39 C-52 -22 -51 -8 -38 -3 C-26 1 -11 0 0 -1 C12 0 30 1 40 -5 C51 -12 50 -27 46 -41 C42 -64 40 -87 31 -103 Z" fill="${a}" stroke="#080c11" stroke-opacity=".35" stroke-width="1.2"/>
        <path d="M5 -100 C27 -93 37 -65 40 -42 C44 -23 42 -10 30 -4 C22 0 17 -1 12 -3 C29 -12 31 -32 28 -48 C25 -68 22 -86 12 -99 Z" fill="#030608" opacity=".24"/>
        <path d="M-36 -75 C-42 -57 -44 -43 -45 -30" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="3.4" stroke-linecap="round"/>

        <!-- 뒷다리 허벅지 -->
        <path d="M-46 -45 C-58 -32 -58 -13 -47 -5 C-39 1 -25 1 -15 -6 C-8 -19 -14 -38 -29 -46 Z" fill="${a}" stroke="#080c11" stroke-opacity=".3" stroke-width="1"/>
        <path d="M46 -45 C58 -32 58 -13 47 -5 C39 1 25 1 15 -6 C8 -19 14 -38 29 -46 Z" fill="${a}" stroke="#080c11" stroke-opacity=".3" stroke-width="1"/>
        <path d="M-49 -34 C-53 -25 -52 -16 -48 -10" fill="none" stroke="#fff" stroke-opacity=".11" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M38 -37 C46 -28 47 -17 43 -10" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="3" stroke-linecap="round"/>

        <!-- 흰 턱시도 가슴: 흉상에서 배까지 이어지는 긴 턱받이 -->
        <path d="M-19 -101 C-26 -88 -24 -80 -31 -67 C-38 -52 -41 -31 -33 -17 C-28 -8 -16 -4 0 -4 C16 -4 28 -8 33 -17 C41 -31 38 -52 31 -67 C24 -80 26 -88 19 -101 C8 -106 -8 -106 -19 -101 Z" fill="#f8f3e9"/>
        <path d="M9 -100 C22 -90 28 -70 33 -52 C37 -36 32 -19 19 -10 C30 -25 28 -44 23 -60 C19 -77 15 -90 9 -100 Z" fill="#c8c0b1" opacity=".5"/>
        <path d="M-19 -94 C-24 -82 -28 -74 -31 -63" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="2.8" stroke-linecap="round"/>
        <g fill="none" stroke="#c9c1b2" stroke-width="1.5" stroke-linecap="round" opacity=".7">
          <path d="M-8 -78 Q-3 -74 3 -79"/>
          <path d="M-12 -63 Q-6 -59 0 -64"/>
          <path d="M-8 -49 Q-3 -45 3 -50"/>
        </g>

        <!-- 앞다리 사이의 그늘과 흰 장화 같은 앞발 -->
        <path d="M-6 -55 C-2 -51 2 -51 6 -55 L6 -5 L-6 -5 Z" fill="#080b0f" opacity=".3"/>
        <path d="M-26 -57 C-29 -45 -29 -28 -27 -14 C-25 -6 -15 -3 -8 -7 C-5 -11 -5 -22 -6 -33 C-7 -43 -9 -52 -11 -58 Z" fill="#f8f3e9"/>
        <path d="M26 -57 C29 -45 29 -28 27 -14 C25 -6 15 -3 8 -7 C5 -11 5 -22 6 -33 C7 -43 9 -52 11 -58 Z" fill="#f8f3e9"/>
        <path d="M11 -55 C15 -43 15 -24 12 -10 C15 -8 17 -8 19 -10 C23 -24 22 -42 18 -54 Z" fill="#c9c1b2" opacity=".42"/>
        <path d="M-21 -54 C-24 -42 -24 -26 -22 -14" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.2" stroke-linecap="round"/>
        <g fill="none" stroke="#7d7a74" stroke-opacity=".5" stroke-width="1.5" stroke-linecap="round">
          <path d="M-20 -12 V-6 M-14 -12 V-6 M14 -12 V-6 M20 -12 V-6"/>
        </g>
        <g fill="#fff" opacity=".55">
          <ellipse cx="-18" cy="-9.5" rx="2.3" ry="1.3"/>
          <ellipse cx="18" cy="-9.5" rx="2.3" ry="1.3"/>
        </g>

        <!-- 빨간 나비넥타이 -->
        <g transform="translate(0 -88)">
          <path d="M-2 -1 C-10 -10 -22 -11 -25 -3 C-27 5 -12 9 -2 2 Z" fill="#a83c32"/>
          <path d="M2 -1 C10 -10 22 -11 25 -3 C27 5 12 9 2 2 Z" fill="#b7473b"/>
          <path d="M-20 -5 C-15 -5 -10 -2 -6 0 M20 -5 C15 -5 10 -2 6 0" fill="none" stroke="#e27a65" stroke-opacity=".6" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M-19 2 C-14 3 -9 3 -5 1 M19 2 C14 3 9 3 5 1" fill="none" stroke="#70251f" stroke-opacity=".45" stroke-width="1.5" stroke-linecap="round"/>
          <ellipse rx="4.6" ry="5.6" fill="#c95747"/>
          <ellipse cx="-1.5" cy="-2" rx="1.4" ry="2.3" fill="#f0937f" opacity=".65"/>
        </g>

        <!-- 고양이 얼굴: 뾰족한 귀, 둥근 이마, 통통한 볼 -->
        <path d="M-39 -143 C-39 -156 -34 -172 -29 -189 C-21 -178 -13 -167 -6 -158 Z" fill="${a}"/>
        <path d="M39 -143 C39 -156 34 -172 29 -189 C21 -178 13 -167 6 -158 Z" fill="${a}"/>
        <path d="M-32 -149 C-32 -159 -30 -169 -27 -179 C-22 -171 -17 -164 -13 -158 Z" fill="#d59a95"/>
        <path d="M32 -149 C32 -159 30 -169 27 -179 C22 -171 17 -164 13 -158 Z" fill="#d59a95"/>
        <path d="M-27 -157 C-27 -163 -26 -169 -25 -173 C-22 -168 -19 -164 -17 -160 Z" fill="#f3c6bc" opacity=".32"/>
        <path d="M27 -157 C27 -163 26 -169 25 -173 C22 -168 19 -164 17 -160 Z" fill="#f3c6bc" opacity=".32"/>
        <path d="M-37 -137 C-43 -135 -46 -131 -44 -126 C-41 -128 -38 -129 -35 -129 Z M37 -137 C43 -135 46 -131 44 -126 C41 -128 38 -129 35 -129 Z" fill="${a}"/>
        <path d="M-39 -130 C-41 -147 -29 -160 -10 -163 C-4 -164 4 -164 10 -163 C29 -160 41 -147 39 -130 C40 -117 33 -106 21 -99 C13 -95 7 -94 0 -94 C-7 -94 -13 -95 -21 -99 C-33 -106 -40 -117 -39 -130 Z" fill="${a}" stroke="#080c11" stroke-opacity=".38" stroke-width="1.2"/>
        <path d="M-31 -143 C-25 -154 -13 -159 -2 -160" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="4" stroke-linecap="round"/>
        <path d="M24 -155 C35 -145 36 -126 30 -113 C27 -106 19 -101 10 -99 C21 -109 27 -121 26 -135 C25 -143 24 -149 24 -155 Z" fill="#030608" opacity=".24"/>

        <!-- 턱시도 특유의 흰 얼굴 무늬 -->
        <path d="M0 -158 C-4 -150 -9 -142 -14 -136 C-19 -131 -22 -125 -23 -119 C-25 -110 -20 -101 -12 -97 C-8 -95 -4 -95 0 -95 C4 -95 8 -95 12 -97 C20 -101 25 -110 23 -119 C22 -125 19 -131 14 -136 C9 -142 4 -150 0 -158 Z" fill="#f8f3e9"/>
        <path d="M6 -151 C8 -142 15 -135 19 -126 C23 -116 22 -106 14 -99 C24 -104 25 -113 23 -119 C22 -125 19 -131 14 -136 C11 -140 8 -146 6 -151 Z" fill="#c9c1b2" opacity=".52"/>
        <path d="M-13 -120 C-17 -111 -14 -102 -7 -99" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/>

        <!-- 반짝이는 호박색 눈 -->
        <g>
          <ellipse cx="-16.5" cy="-131.5" rx="7.4" ry="8.6" fill="#0d1116"/>
          <ellipse cx="-16.5" cy="-131.3" rx="6.1" ry="7.3" fill="#e4bd58"/>
          <ellipse cx="-16.5" cy="-131.3" rx="4.8" ry="6.1" fill="#f0d271"/>
          <ellipse cx="-16.5" cy="-131.2" rx="3.05" ry="5.45" fill="#14191f"/>
          <circle cx="-18.5" cy="-134.5" r="1.95" fill="#fff"/>
          <circle cx="-14.2" cy="-128.3" r=".85" fill="#fff" opacity=".85"/>
          <path d="M-23.4 -133.2 C-21.5 -139.3 -14.2 -141.2 -10.2 -137.2" fill="none" stroke="#0a0e12" stroke-width="2" stroke-linecap="round"/>
          <ellipse cx="16.5" cy="-131.5" rx="7.4" ry="8.6" fill="#0d1116"/>
          <ellipse cx="16.5" cy="-131.3" rx="6.1" ry="7.3" fill="#e4bd58"/>
          <ellipse cx="16.5" cy="-131.3" rx="4.8" ry="6.1" fill="#f0d271"/>
          <ellipse cx="16.5" cy="-131.2" rx="3.05" ry="5.45" fill="#14191f"/>
          <circle cx="14.5" cy="-134.5" r="1.95" fill="#fff"/>
          <circle cx="18.8" cy="-128.3" r=".85" fill="#fff" opacity=".85"/>
          <path d="M10.2 -137.2 C14.2 -141.2 21.5 -139.3 23.4 -133.2" fill="none" stroke="#0a0e12" stroke-width="2" stroke-linecap="round"/>
        </g>

        <!-- 분홍 코, 고양이 입, 수염 -->
        <path d="M-5.2 -121.6 Q0 -123.5 5.2 -121.6 Q5.4 -118.4 0 -114.6 Q-5.4 -118.4 -5.2 -121.6 Z" fill="#d18a87"/>
        <path d="M-2.4 -121.2 Q0 -122.1 2.4 -121.2" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M0 -114.6 V-111.2 M0 -111.2 Q-5 -107.2 -10.5 -111.4 M0 -111.2 Q5 -107.2 10.5 -111.4" fill="none" stroke="#30343a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <g fill="#857e76" opacity=".55">
          <circle cx="-10" cy="-109.4" r=".8"/><circle cx="-13" cy="-106.3" r=".8"/><circle cx="-8.5" cy="-104.8" r=".8"/>
          <circle cx="10" cy="-109.4" r=".8"/><circle cx="13" cy="-106.3" r=".8"/><circle cx="8.5" cy="-104.8" r=".8"/>
        </g>
        <g fill="none" stroke="#f1ece2" stroke-opacity=".68" stroke-width="1.4" stroke-linecap="round">
          <path d="M-23 -111 L-48 -118 M-24 -107 L-51 -106 M-23 -103 L-46 -96"/>
          <path d="M23 -111 L48 -118 M24 -107 L51 -106 M23 -103 L46 -96"/>
        </g>`, 58);
    },

    shiba(bay, item) {
      const a = esc(item.accent || '#d99552');
      return wrap(bay, 180, 198, `
        <!-- 등 뒤로 감겨 올라간 폭신한 시바 꼬리 -->
        <path d="M30 -44 C50 -42 67 -47 72 -64 C78 -84 64 -99 48 -96 C34 -94 28 -82 34 -73 C39 -66 49 -66 55 -73" fill="none" stroke="${a}" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M77 -51 C83 -58 84 -69 81 -79" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="4" stroke-linecap="round"/>
        <path d="M47 -41 C59 -44 67 -52 71 -62" fill="none" stroke="#000" stroke-opacity=".14" stroke-width="4" stroke-linecap="round"/>
        <path d="M35 -67 C36 -80 47 -89 59 -87 C66 -86 70 -80 72 -73" fill="none" stroke="#f9eedb" stroke-width="8" stroke-linecap="round"/>
        <path d="M45 -80 C51 -84 58 -84 64 -80" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.2" stroke-linecap="round"/>
        <!-- 꼬리 끝의 갈라진 털 -->
        <path d="M56 -105 L59 -111 L63 -103 Z M71 -98 L79 -101 L74 -93 Z M81 -78 L86 -80 L82 -73 Z" fill="${a}"/>

        <!-- 앉아 있는 몸통 -->
        <path d="M-27 -108 C-38 -89 -42 -65 -40 -44 C-39 -29 -43 -15 -45 -8 C-47 -2 -40 0 -30 0 L30 0 C41 0 48 -3 45 -11 C42 -20 41 -30 42 -44 C43 -67 39 -90 28 -108 Z" fill="${a}" stroke="#4c2d18" stroke-opacity=".32" stroke-width="1.2"/>
        <path d="M7 -106 C25 -96 32 -66 34 -44 C36 -26 36 -12 29 -5 C39 -11 43 -24 42 -43 C43 -69 39 -92 28 -108 Z" fill="#422512" opacity=".22"/>
        <path d="M-35 -78 C-40 -62 -42 -49 -41 -35" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="3.5" stroke-linecap="round"/>

        <!-- 크림빛 가슴과 배의 우라지로 무늬 -->
        <path d="M-21 -102 C-31 -87 -29 -76 -34 -62 C-39 -48 -35 -29 -26 -16 C-14 -8 14 -8 26 -16 C35 -29 38 -48 33 -62 C28 -77 31 -88 20 -102 C10 -108 -10 -108 -21 -102 Z" fill="#f9eedb"/>
        <path d="M6 -102 C20 -92 24 -74 31 -58 C35 -43 31 -26 22 -17 C33 -30 35 -51 30 -64 C26 -79 19 -93 6 -102 Z" fill="#d8bf98" opacity=".55"/>
        <path d="M-17 -95 C-22 -87 -25 -80 -27 -71" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.8" stroke-linecap="round"/>
        <g fill="none" stroke="#d8c09c" stroke-width="1.5" stroke-linecap="round" opacity=".8">
          <path d="M-8 -82 Q-3 -78 3 -83"/>
          <path d="M-12 -65 Q-6 -61 0 -66"/>
          <path d="M-8 -42 Q-3 -38 3 -43"/>
        </g>

        <!-- 뒷다리 허벅지와 크림빛 뒷발 -->
        <path d="M-38 -53 C-54 -43 -58 -25 -52 -12 C-47 -2 -33 1 -24 -4 C-16 -11 -20 -29 -27 -43 C-29 -48 -33 -52 -38 -53 Z" fill="${a}" stroke="#4c2d18" stroke-opacity=".25" stroke-width="1"/>
        <path d="M38 -53 C54 -43 58 -25 52 -12 C47 -2 33 1 24 -4 C16 -11 20 -29 27 -43 C29 -48 33 -52 38 -53 Z" fill="${a}" stroke="#4c2d18" stroke-opacity=".25" stroke-width="1"/>
        <path d="M-42 -44 C-49 -34 -50 -23 -47 -15" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M36 -43 C45 -34 48 -22 44 -12" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="3" stroke-linecap="round"/>
        <path d="M-51 -12 C-54 -6 -49 -1 -40 0 L-24 0 C-17 0 -16 -6 -22 -10 C-29 -14 -43 -16 -51 -12 Z" fill="#f9eedb"/>
        <path d="M51 -12 C54 -6 49 -1 40 0 L24 0 C17 0 16 -6 22 -10 C29 -14 43 -16 51 -12 Z" fill="#f9eedb"/>
        <path d="M43 -12 C50 -9 52 -5 49 -1 L43 -1 C45 -5 43 -9 37 -12 Z" fill="#d9c09a" opacity=".5"/>
        <g fill="none" stroke="#a88a68" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round">
          <path d="M-43 -7 V-2 M-37 -8 V-2 M37 -8 V-2 M43 -7 V-2"/>
        </g>

        <!-- 앞다리 사이 그늘, 크림빛 앞다리와 발가락 -->
        <path d="M-5.5 -59 C-2.4 -55 2.4 -55 5.5 -59 C6.8 -41 7 -20 5.2 -7 C3.2 -2 -3.2 -2 -5.2 -7 C-7 -20 -6.8 -41 -5.5 -59 Z" fill="#5c3b22" opacity=".28"/>
        <path d="M-25 -59 C-28 -46 -29 -28 -27 -12 C-26 -4 -23 0 -17 0 C-10 0 -7 -3 -7 -10 C-7 -25 -8 -43 -11 -58 Z" fill="#f9eedb"/>
        <path d="M25 -59 C28 -46 29 -28 27 -12 C26 -4 23 0 17 0 C10 0 7 -3 7 -10 C7 -25 8 -43 11 -58 Z" fill="#f9eedb"/>
        <path d="M-25 -59 C-28 -46 -29 -28 -27 -12 C-26 -5 -24 -1 -20 0 L-17 0 C-21 -8 -21 -27 -19 -42 C-18 -48 -17 -54 -17 -57 Z" fill="${a}"/>
        <path d="M25 -59 C28 -46 29 -28 27 -12 C26 -5 24 -1 20 0 L17 0 C21 -8 21 -27 19 -42 C18 -48 17 -54 17 -57 Z" fill="${a}"/>
        <path d="M11 -58 C15 -45 15 -24 12 -10 C15 -8 17 -8 19 -10 C23 -24 22 -42 18 -56 Z" fill="#d9c09a" opacity=".5"/>
        <path d="M-20 -55 C-23 -43 -23 -27 -21 -14" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>
        <g fill="none" stroke="#a38665" stroke-opacity=".62" stroke-width="1.6" stroke-linecap="round">
          <path d="M-21 -7 V-1 M-15 -7 V-1 M15 -7 V-1 M21 -7 V-1"/>
        </g>
        <g fill="#fff" opacity=".5">
          <ellipse cx="-18" cy="-5.4" rx="2.2" ry="1.2"/>
          <ellipse cx="18" cy="-5.4" rx="2.2" ry="1.2"/>
        </g>

        <!-- 붉은 목줄과 황동 방울 -->
        <path d="M-32 -113 Q0 -102 32 -113 L32 -103 Q0 -91 -32 -103 Z" fill="#ad4338"/>
        <path d="M-27 -108 Q0 -99 27 -108" fill="none" stroke="#e37d69" stroke-opacity=".6" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M-27 -100 Q0 -92 27 -100" fill="none" stroke="#72261f" stroke-opacity=".4" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="0" cy="-99" r="7" fill="#d6a951" stroke="#805e2c" stroke-width="1.2"/>
        <path d="M-4.2 -102.5 C-1 -105.4 3.5 -104.4 5 -101.2" fill="none" stroke="#fff4cd" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>
        <path d="M-4.6 -97.6 H4.6" stroke="#6d4c23" stroke-width="1.7" stroke-linecap="round"/>
        <circle cx="0" cy="-97.1" r="1.5" fill="#6d4c23"/>
        <path d="M-2.7 -106.5 Q0 -109.4 2.7 -106.5" fill="none" stroke="#c89c48" stroke-width="1.8" stroke-linecap="round"/>

        <!-- 빼꼼한 뾰족 귀 -->
        <path d="M-39 -150 L-31 -194 L-7 -166 Z" fill="${a}" stroke="#4c2d18" stroke-opacity=".3" stroke-width="1.1"/>
        <path d="M39 -150 L31 -194 L7 -166 Z" fill="${a}" stroke="#4c2d18" stroke-opacity=".3" stroke-width="1.1"/>
        <path d="M-34 -153 L-29 -182 L-15 -166 Z" fill="#f2d4ba"/>
        <path d="M34 -153 L29 -182 L15 -166 Z" fill="#f2d4ba"/>
        <path d="M-29 -159 L-27 -175 L-20 -166 Z" fill="#d6a385" opacity=".8"/>
        <path d="M29 -159 L27 -175 L20 -166 Z" fill="#d6a385" opacity=".8"/>
        <path d="M-27 -168 L-29 -186 L-24 -182 Z M27 -168 L29 -186 L24 -182 Z" fill="#fff" opacity=".12"/>

        <!-- 둥근 시바 얼굴과 볼 털 -->
        <path d="M-38 -132 L-47 -126 L-39 -122 Z M-37 -121 L-44 -114 L-33 -113 Z" fill="${a}"/>
        <path d="M38 -132 L47 -126 L39 -122 Z M37 -121 L44 -114 L33 -113 Z" fill="${a}"/>
        <path d="M-39 -143 C-40 -159 -23 -172 0 -172 C23 -172 40 -159 39 -143 C38 -127 29 -114 16 -109 C9 -106 -9 -106 -16 -109 C-29 -114 -38 -127 -39 -143 Z" fill="${a}" stroke="#4a2b16" stroke-opacity=".28" stroke-width="1.2"/>
        <path d="M18 -165 C32 -156 38 -143 37 -131 C35 -120 29 -113 22 -110 C28 -119 31 -132 29 -144 C27 -153 22 -159 18 -165 Z" fill="#472814" opacity=".22"/>
        <path d="M-31 -151 C-25 -162 -12 -168 0 -168" fill="none" stroke="#fff" stroke-opacity=".15" stroke-width="4" stroke-linecap="round"/>

        <!-- 크림빛 볼, 입언저리, 눈 위 점 -->
        <ellipse cx="-23" cy="-125" rx="18" ry="16.5" transform="rotate(-14 -23 -125)" fill="#f9eedb"/>
        <ellipse cx="23" cy="-125" rx="18" ry="16.5" transform="rotate(14 23 -125)" fill="#f9eedb"/>
        <ellipse cx="0" cy="-115.5" rx="19" ry="12.5" fill="#f9eedb"/>
        <path d="M21 -136 C33 -132 35 -119 27 -114 C22 -110 15 -110 11 -113 C22 -115 28 -124 21 -136 Z" fill="#d8be98" opacity=".42"/>
        <path d="M-30 -124 C-28 -118 -22 -113 -15 -112" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="-17.5" cy="-156.5" rx="5.4" ry="3.1" transform="rotate(-16 -17.5 -156.5)" fill="#f9eedb" opacity=".96"/>
        <ellipse cx="17.5" cy="-156.5" rx="5.4" ry="3.1" transform="rotate(16 17.5 -156.5)" fill="#f9eedb" opacity=".96"/>
        <ellipse cx="-28" cy="-120.5" rx="5.5" ry="3.2" transform="rotate(-12 -28 -120.5)" fill="#e29b7e" opacity=".26"/>
        <ellipse cx="28" cy="-120.5" rx="5.5" ry="3.2" transform="rotate(12 28 -120.5)" fill="#e29b7e" opacity=".26"/>

        <!-- 짙은 갈색의 반짝이는 눈 -->
        <g>
          <ellipse cx="-16" cy="-141.5" rx="5.5" ry="6" fill="#201611"/>
          <ellipse cx="-16" cy="-140.8" rx="4.1" ry="4.3" fill="#5a3a27"/>
          <ellipse cx="-16" cy="-141.2" rx="2.7" ry="3.6" fill="#150e0a"/>
          <circle cx="-18" cy="-143.8" r="1.7" fill="#fff"/>
          <circle cx="-13.7" cy="-138.8" r=".75" fill="#fff" opacity=".8"/>
          <path d="M-22.1 -143.5 C-20.4 -148.2 -14 -149.4 -10.2 -146.1" fill="none" stroke="#2c1b12" stroke-width="1.9" stroke-linecap="round"/>
          <ellipse cx="16" cy="-141.5" rx="5.5" ry="6" fill="#201611"/>
          <ellipse cx="16" cy="-140.8" rx="4.1" ry="4.3" fill="#5a3a27"/>
          <ellipse cx="16" cy="-141.2" rx="2.7" ry="3.6" fill="#150e0a"/>
          <circle cx="14" cy="-143.8" r="1.7" fill="#fff"/>
          <circle cx="18.3" cy="-138.8" r=".75" fill="#fff" opacity=".8"/>
          <path d="M10.2 -146.1 C14 -149.4 20.4 -148.2 22.1 -143.5" fill="none" stroke="#2c1b12" stroke-width="1.9" stroke-linecap="round"/>
        </g>

        <!-- 검은 코, 웃는 입, 작은 혀, 수염 -->
        <path d="M-5.2 -129 Q0 -131.5 5.2 -129 Q6 -125.7 0 -122.5 Q-6 -125.7 -5.2 -129 Z" fill="#2a1c16"/>
        <ellipse cx="-1.7" cy="-128.7" rx="1.8" ry=".9" fill="#fff" opacity=".38"/>
        <path d="M-3.2 -115.2 Q0 -110.3 3.2 -115.2 Z" fill="#e59b8e"/>
        <path d="M0 -122.5 V-119.4 M0 -119.4 Q-6 -114.4 -12 -118.7 M0 -119.4 Q6 -114.4 12 -118.7" fill="none" stroke="#3b271d" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
        <g fill="#9e7f63" opacity=".55">
          <circle cx="-10.5" cy="-115.3" r=".75"/><circle cx="-13" cy="-112.2" r=".75"/><circle cx="-8.8" cy="-110.6" r=".75"/>
          <circle cx="10.5" cy="-115.3" r=".75"/><circle cx="13" cy="-112.2" r=".75"/><circle cx="8.8" cy="-110.6" r=".75"/>
        </g>
        <g fill="none" stroke="#fff0d5" stroke-opacity=".55" stroke-width="1.35" stroke-linecap="round">
          <path d="M-34 -117 L-53 -122 M-34 -113 L-54 -113 M-33 -109 L-51 -103"/>
          <path d="M34 -117 L53 -122 M34 -113 L54 -113 M33 -109 L51 -103"/>
        </g>`, 62);
    },

    teddy(bay, item) {
      const a = esc(item.accent || '#a8764c');
      return wrap(bay, 136, 194, `
        <!-- 양팔: 어깨에서 바깥으로 둥글게 내려온 봉제 팔 -->
        <path d="M-31 -101 C-45 -102 -60 -86 -62 -67 C-63 -55 -53 -48 -43 -53 C-36 -57 -32 -68 -32 -81 Z" fill="${a}" stroke="#382214" stroke-opacity=".3" stroke-width="1.2"/>
        <path d="M31 -101 C45 -102 60 -86 62 -67 C63 -55 53 -48 43 -53 C36 -57 32 -68 32 -81 Z" fill="${a}" stroke="#382214" stroke-opacity=".3" stroke-width="1.2"/>
        <path d="M-42 -95 C-51 -88 -57 -78 -58 -67" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M39 -97 C51 -88 57 -77 57 -66" fill="none" stroke="#1c0d05" stroke-opacity=".2" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M-44 -93 C-50 -84 -52 -74 -50 -63 M44 -93 C50 -84 52 -74 50 -63" fill="none" stroke="#4c301e" stroke-opacity=".45" stroke-width="1.4" stroke-dasharray="2.4 3.1" stroke-linecap="round"/>
        <!-- 팔 끝의 작은 손바닥 패드 -->
        <ellipse cx="-52" cy="-59.5" rx="8" ry="7.6" transform="rotate(24 -52 -59.5)" fill="#d9b68f"/>
        <ellipse cx="-52" cy="-59.5" rx="4.5" ry="4.1" transform="rotate(24 -52 -59.5)" fill="#b88c65"/>
        <circle cx="-58" cy="-66" r="2.1" fill="#b88c65"/><circle cx="-50" cy="-66" r="2.1" fill="#b88c65"/><circle cx="-43" cy="-60" r="1.9" fill="#b88c65"/>
        <ellipse cx="52" cy="-59.5" rx="8" ry="7.6" transform="rotate(-24 52 -59.5)" fill="#d9b68f"/>
        <ellipse cx="52" cy="-59.5" rx="4.5" ry="4.1" transform="rotate(-24 52 -59.5)" fill="#b88c65"/>
        <circle cx="58" cy="-66" r="2.1" fill="#b88c65"/><circle cx="50" cy="-66" r="2.1" fill="#b88c65"/><circle cx="43" cy="-60" r="1.9" fill="#b88c65"/>

        <!-- 통통한 몸통 -->
        <path d="M-26 -111 C-37 -96 -39 -76 -43 -57 C-50 -37 -46 -15 -29 -7 C-18 -2 18 -2 29 -7 C46 -15 50 -37 43 -57 C39 -76 37 -96 26 -111 Z" fill="${a}" stroke="#382214" stroke-opacity=".3" stroke-width="1.2"/>
        <path d="M6 -108 C26 -97 32 -72 39 -53 C44 -35 38 -16 23 -9 C36 -27 33 -53 24 -75 C19 -88 13 -99 6 -108 Z" fill="#1c0d05" opacity=".2"/>
        <path d="M-32 -95 C-37 -81 -40 -69 -42 -56" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="4" stroke-linecap="round"/>

        <!-- 밝은 배 부분과 봉제선 -->
        <path d="M-23 -89 C-33 -74 -36 -52 -28 -34 C-21 -20 -8 -15 0 -15 C8 -15 20 -20 28 -34 C36 -52 33 -75 23 -89 C15 -100 -15 -100 -23 -89 Z" fill="#d9b792"/>
        <path d="M7 -89 C23 -74 28 -52 20 -33 C16 -24 8 -18 0 -16 C15 -16 28 -27 31 -42 C35 -59 25 -80 7 -89 Z" fill="#b58d67" opacity=".48"/>
        <path d="M-22 -82 C-27 -70 -28 -57 -24 -46" fill="none" stroke="#fff0d6" stroke-opacity=".48" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M-23 -89 C-33 -74 -36 -52 -28 -34 C-21 -20 -8 -15 0 -15 C8 -15 20 -20 28 -34 C36 -52 33 -75 23 -89 C15 -100 -15 -100 -23 -89 Z" fill="none" stroke="#7b5638" stroke-opacity=".38" stroke-width="1.5" stroke-dasharray="2.5 3.4" stroke-linecap="round"/>
        <g fill="none" stroke="#f0d8b7" stroke-opacity=".35" stroke-width="1.4" stroke-linecap="round">
          <path d="M-17 -72 Q-13 -68 -8 -72"/><path d="M-10 -56 Q-5 -52 0 -56"/>
        </g>
        <!-- 낡은 하트 보수 패치 -->
        <g transform="rotate(7 17 -44)">
          <rect x="6" y="-56" width="22" height="23" rx="3" fill="#cc9f76" stroke="#795437" stroke-width="1.2"/>
          <rect x="8.8" y="-53.4" width="16.4" height="17.8" rx="2" fill="none" stroke="#f4dfbf" stroke-opacity=".75" stroke-width="1.25" stroke-dasharray="2.1 2.6"/>
          <path d="M17 -47.8 C14 -51.8 10.2 -49 12.2 -45 L17 -40.4 L21.8 -45 C23.8 -49 20 -51.8 17 -47.8 Z" fill="#a45c4f" opacity=".78"/>
        </g>

        <!-- 큰 봉제 발과 발바닥 패드 (왼쪽 발을 좌우대칭) -->
        <g>
          <path d="M-51 -27 C-58 -19 -58 -8 -51 -3 C-44 0 -25 0 -17 -5 C-10 -12 -13 -26 -23 -34 C-32 -41 -45 -36 -51 -27 Z" fill="${a}" stroke="#382214" stroke-opacity=".28" stroke-width="1.2"/>
          <path d="M-46 -30 C-48 -24 -49 -17 -47 -11" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="3" stroke-linecap="round"/>
          <ellipse cx="-34" cy="-15" rx="17.5" ry="15.5" transform="rotate(-8 -34 -15)" fill="#dfbf9b"/>
          <ellipse cx="-34" cy="-15" rx="19.3" ry="17" transform="rotate(-8 -34 -15)" fill="none" stroke="#f7e5ca" stroke-opacity=".65" stroke-width="1.3" stroke-dasharray="2.2 2.8"/>
          <ellipse cx="-35" cy="-11.8" rx="8.3" ry="8.9" transform="rotate(-8 -35 -11.8)" fill="#bb8e67"/>
          <path d="M-39 -17.5 Q-35 -20.5 -31 -17.5" fill="none" stroke="#f4d9b7" stroke-opacity=".4" stroke-width="1.6" stroke-linecap="round"/>
          <ellipse cx="-46" cy="-19" rx="3.9" ry="4.2" transform="rotate(-20 -46 -19)" fill="#bb8e67"/>
          <ellipse cx="-38.8" cy="-24.2" rx="4.2" ry="4.6" transform="rotate(-6 -38.8 -24.2)" fill="#bb8e67"/>
          <ellipse cx="-28.8" cy="-24.2" rx="4.2" ry="4.6" transform="rotate(8 -28.8 -24.2)" fill="#bb8e67"/>
          <ellipse cx="-21.2" cy="-18.2" rx="3.7" ry="4" transform="rotate(18 -21.2 -18.2)" fill="#bb8e67"/>
        </g>
        <g transform="scale(-1 1)">
          <path d="M-51 -27 C-58 -19 -58 -8 -51 -3 C-44 0 -25 0 -17 -5 C-10 -12 -13 -26 -23 -34 C-32 -41 -45 -36 -51 -27 Z" fill="${a}" stroke="#382214" stroke-opacity=".28" stroke-width="1.2"/>
          <path d="M-46 -30 C-48 -24 -49 -17 -47 -11" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="3" stroke-linecap="round"/>
          <ellipse cx="-34" cy="-15" rx="17.5" ry="15.5" transform="rotate(-8 -34 -15)" fill="#dfbf9b"/>
          <ellipse cx="-34" cy="-15" rx="19.3" ry="17" transform="rotate(-8 -34 -15)" fill="none" stroke="#f7e5ca" stroke-opacity=".65" stroke-width="1.3" stroke-dasharray="2.2 2.8"/>
          <ellipse cx="-35" cy="-11.8" rx="8.3" ry="8.9" transform="rotate(-8 -35 -11.8)" fill="#bb8e67"/>
          <path d="M-39 -17.5 Q-35 -20.5 -31 -17.5" fill="none" stroke="#f4d9b7" stroke-opacity=".4" stroke-width="1.6" stroke-linecap="round"/>
          <ellipse cx="-46" cy="-19" rx="3.9" ry="4.2" transform="rotate(-20 -46 -19)" fill="#bb8e67"/>
          <ellipse cx="-38.8" cy="-24.2" rx="4.2" ry="4.6" transform="rotate(-6 -38.8 -24.2)" fill="#bb8e67"/>
          <ellipse cx="-28.8" cy="-24.2" rx="4.2" ry="4.6" transform="rotate(8 -28.8 -24.2)" fill="#bb8e67"/>
          <ellipse cx="-21.2" cy="-18.2" rx="3.7" ry="4" transform="rotate(18 -21.2 -18.2)" fill="#bb8e67"/>
        </g>

        <!-- 빈티지 관절 버튼 -->
        <g>
          <circle cx="-37" cy="-90" r="4.7" fill="#3d2818" stroke="#d2a66a" stroke-width="1.6"/>
          <circle cx="-38.2" cy="-91.3" r="1.2" fill="#fff1cf" opacity=".65"/>
          <circle cx="37" cy="-90" r="4.7" fill="#3d2818" stroke="#d2a66a" stroke-width="1.6"/>
          <circle cx="35.8" cy="-91.3" r="1.2" fill="#fff1cf" opacity=".65"/>
          <circle cx="-32" cy="-39" r="4.1" fill="#3d2818" stroke="#d2a66a" stroke-width="1.4"/>
          <circle cx="-33" cy="-40.1" r="1" fill="#fff1cf" opacity=".55"/>
          <circle cx="32" cy="-39" r="4.1" fill="#3d2818" stroke="#d2a66a" stroke-width="1.4"/>
          <circle cx="31" cy="-40.1" r="1" fill="#fff1cf" opacity=".55"/>
        </g>

        <!-- 목에 묶은 버건디 리본 -->
        <path d="M-3 -102 C-8 -94 -11 -85 -13 -76 L-6 -80 L-2 -77 C-1 -86 1 -95 2 -102 Z" fill="#8e352f"/>
        <path d="M3 -102 C8 -94 11 -85 13 -76 L6 -80 L2 -77 C1 -86 -1 -95 -2 -102 Z" fill="#983b34"/>
        <path d="M-2 -105 C-13 -115 -29 -117 -32 -106 C-34 -95 -16 -92 -2 -101 Z" fill="#a23f36"/>
        <path d="M2 -105 C13 -115 29 -117 32 -106 C34 -95 16 -92 2 -101 Z" fill="#aa463b"/>
        <path d="M-25 -108 C-20 -111 -14 -109 -8 -104 M25 -108 C20 -111 14 -109 8 -104" fill="none" stroke="#e17a66" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M-24 -96 C-18 -95 -11 -96 -6 -99 M24 -96 C18 -95 11 -96 6 -99" fill="none" stroke="#64221e" stroke-opacity=".45" stroke-width="1.6" stroke-linecap="round"/>
        <ellipse cx="0" cy="-103" rx="5.2" ry="6.5" fill="#bd5245"/>
        <path d="M-2.5 -106.5 Q0 -108.5 2.5 -106.5" fill="none" stroke="#f09a85" stroke-opacity=".6" stroke-width="1.5" stroke-linecap="round"/>

        <!-- 둥근 귀 (뒤에 그려 머리카락에 자연스럽게 겹침) -->
        <g transform="rotate(-18 -32 -170)">
          <ellipse cx="-32" cy="-170" rx="16" ry="17.5" fill="${a}" stroke="#382214" stroke-opacity=".28" stroke-width="1.2"/>
          <ellipse cx="-32" cy="-170" rx="9.2" ry="10.6" fill="#d3af88"/>
          <path d="M-37 -174 C-35 -180 -28 -180 -26 -174" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>
          <path d="M-38.6 -165 C-37.5 -174 -29.4 -180 -24.2 -171.5" fill="none" stroke="#63432d" stroke-opacity=".45" stroke-width="1.25" stroke-dasharray="2 2.7" stroke-linecap="round"/>
        </g>
        <g transform="rotate(18 32 -170)">
          <ellipse cx="32" cy="-170" rx="16" ry="17.5" fill="${a}" stroke="#382214" stroke-opacity=".28" stroke-width="1.2"/>
          <ellipse cx="32" cy="-170" rx="9.2" ry="10.6" fill="#d3af88"/>
          <path d="M27 -174 C29 -180 36 -180 38 -174" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>
          <path d="M25.6 -171.5 C30.6 -180 38 -174 38.6 -165" fill="none" stroke="#63432d" stroke-opacity=".45" stroke-width="1.25" stroke-dasharray="2 2.7" stroke-linecap="round"/>
        </g>

        <!-- 머리: 이마가 넓고 볼이 둥근 곰 얼굴 -->
        <path d="M-36 -141 C-39 -159 -27 -174 -7 -177 C-2 -178 2 -178 7 -177 C27 -174 39 -159 36 -141 C39 -126 30 -112 16 -108 C8 -106 -8 -106 -16 -108 C-30 -112 -39 -126 -36 -141 Z" fill="${a}" stroke="#382214" stroke-opacity=".3" stroke-width="1.2"/>
        <path d="M19 -168 C32 -158 37 -145 34 -135 C31 -122 24 -114 14 -109 C25 -119 29 -134 26 -147 C24 -156 22 -163 19 -168 Z" fill="#1e0f07" opacity=".23"/>
        <path d="M-29 -153 C-22 -165 -9 -171 2 -171" fill="none" stroke="#fff" stroke-opacity=".15" stroke-width="4" stroke-linecap="round"/>
        <path d="M37 -136 L42 -132 L36 -128 Z M-37 -136 L-42 -132 L-36 -128 Z" fill="${a}"/>
        <path d="M0 -177 V-153" fill="none" stroke="#3b2415" stroke-opacity=".4" stroke-width="1.5" stroke-dasharray="2.5 2.6" stroke-linecap="round"/>
        <path d="M-27 -158 C-32 -150 -34 -141 -32 -132 M27 -158 C32 -150 34 -141 32 -132" fill="none" stroke="#3b2415" stroke-opacity=".27" stroke-width="1.2" stroke-dasharray="2.2 3" stroke-linecap="round"/>
        <g fill="none" stroke="#fff" stroke-opacity=".15" stroke-width="1.6" stroke-linecap="round">
          <path d="M-17 -165 Q-12 -168 -7 -166"/><path d="M-4 -169 Q1 -171 6 -169"/><path d="M13 -166 Q17 -167 20 -164"/>
          <path d="M-33 -142 Q-34 -137 -32 -132"/><path d="M33 -142 Q34 -137 32 -132"/>
        </g>

        <!-- 밝은 주둥이와 이음선 -->
        <path d="M-21 -134 C-22 -146 -11 -153 0 -153 C11 -153 22 -146 21 -134 C22 -123 13 -116 0 -116 C-13 -116 -22 -123 -21 -134 Z" fill="#e7cba6"/>
        <path d="M4 -152 C15 -148 20 -140 19 -130 C18 -122 10 -117 0 -116 C11 -119 16 -127 14 -136 C12 -143 8 -148 4 -152 Z" fill="#c19a72" opacity=".45"/>
        <path d="M-17 -140 C-15 -146 -8 -150 0 -151" fill="none" stroke="#fff" stroke-opacity=".48" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M0 -128 V-124.5" fill="none" stroke="#4a3222" stroke-width="1.6" stroke-linecap="round"/>
        <ellipse cx="-23.5" cy="-130" rx="5.5" ry="3.2" transform="rotate(-10 -23.5 -130)" fill="#df8e7b" opacity=".28"/>
        <ellipse cx="23.5" cy="-130" rx="5.5" ry="3.2" transform="rotate(10 23.5 -130)" fill="#df8e7b" opacity=".28"/>
        <g fill="#9f7654" opacity=".55">
          <circle cx="-10" cy="-132" r=".85"/><circle cx="-14" cy="-128.5" r=".85"/><circle cx="-9" cy="-126.8" r=".85"/>
          <circle cx="10" cy="-132" r=".85"/><circle cx="14" cy="-128.5" r=".85"/><circle cx="9" cy="-126.8" r=".85"/>
        </g>

        <!-- 코: 갈색 단추처럼 도톰한 자수 코 -->
        <path d="M-7 -138 Q0 -142.5 7 -138 Q8 -134.5 3 -131.5 L0 -129.5 L-3 -131.5 Q-8 -134.5 -7 -138 Z" fill="#3b281c"/>
        <ellipse cx="-2" cy="-138.3" rx="2.2" ry="1.1" fill="#fff" opacity=".3"/>
        <path d="M0 -124.5 Q-7 -118.5 -12 -124 M0 -124.5 Q7 -118.5 12 -124" fill="none" stroke="#4a3222" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>

        <!-- 단추 눈과 바느질 눈썹 -->
        <g>
          <circle cx="-15.5" cy="-150" r="4.9" fill="#2a1b12"/>
          <circle cx="-15.5" cy="-150" r="3.8" fill="#5a3c26"/>
          <circle cx="-16.8" cy="-150.9" r=".95" fill="#b99878"/><circle cx="-14.2" cy="-149.1" r=".95" fill="#b99878"/>
          <path d="M-17 -151.3 L-14 -148.7 M-14 -151.3 L-17 -148.7" stroke="#2a1b12" stroke-width=".8" stroke-linecap="round"/>
          <circle cx="-17.2" cy="-151.8" r="1.08" fill="#fff" opacity=".82"/>
          <circle cx="15.5" cy="-150" r="4.9" fill="#2a1b12"/>
          <circle cx="15.5" cy="-150" r="3.8" fill="#5a3c26"/>
          <circle cx="14.2" cy="-150.9" r=".95" fill="#b99878"/><circle cx="16.8" cy="-149.1" r=".95" fill="#b99878"/>
          <path d="M14 -151.3 L17 -148.7 M17 -151.3 L14 -148.7" stroke="#2a1b12" stroke-width=".8" stroke-linecap="round"/>
          <circle cx="13.8" cy="-151.8" r="1.08" fill="#fff" opacity=".82"/>
          <path d="M-21.5 -158.5 Q-16.5 -161.5 -11.8 -158.7 M21.5 -158.5 Q16.5 -161.5 11.8 -158.7" fill="none" stroke="#3b2415" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/>
        </g>`, 57);
    },

    rocketfig(bay, item) {
      const a = esc(item.accent || '#d95b3c');
      return wrap(bay, 178, 195, `
        <!-- 양철 발사대: 2단 원판 + 황동 테 + 리벳 -->
        <ellipse cx="0" cy="-9" rx="68" ry="9" fill="#17222d"/>
        <rect x="-68" y="-19" width="136" height="10" fill="#2c3d4d"/>
        <ellipse cx="0" cy="-19" rx="68" ry="9" fill="#415768"/>
        <ellipse cx="0" cy="-19" rx="60" ry="7" fill="none" stroke="#fff4df" stroke-opacity=".18" stroke-width="1.5"/>
        <ellipse cx="0" cy="-21" rx="55" ry="6.2" fill="#2d3f50"/>
        <ellipse cx="0" cy="-21" rx="48" ry="4.6" fill="none" stroke="${a}" stroke-width="2" opacity=".85"/>
        <g fill="#d4ae70">
          <circle cx="-46" cy="-13.8" r="1.5"/><circle cx="-26" cy="-12.8" r="1.5"/>
          <circle cx="0" cy="-12.2" r="1.5"/><circle cx="26" cy="-12.8" r="1.5"/><circle cx="46" cy="-13.8" r="1.5"/>
        </g>
        <path d="M-64 -18 Q-55 -10 -41 -7" fill="none" stroke="#c7d9e5" stroke-opacity=".28" stroke-width="1.8" stroke-linecap="round"/>

        <!-- 뒤로 젖혀진 유선형 날개 (왼쪽 밝은 면 / 오른쪽 그늘 면) -->
        <path d="M-27 -113 C-42 -95 -49 -68 -59 -32 Q-56 -25 -43 -24 L-27 -31 Z" fill="${a}"/>
        <path d="M-27 -113 C-42 -95 -49 -68 -59 -32 Q-56 -27 -50 -25 C-43 -54 -37 -84 -27 -113 Z" fill="#35180f" opacity=".24"/>
        <path d="M-29 -105 C-40 -90 -45 -66 -54 -36" fill="none" stroke="#fff2dc" stroke-opacity=".44" stroke-width="2" stroke-linecap="round"/>
        <circle cx="-47" cy="-43" r="1.4" fill="#ffe6b4" opacity=".6"/>
        <path d="M27 -113 C42 -95 49 -68 59 -32 Q56 -25 43 -24 L27 -31 Z" fill="${a}"/>
        <path d="M27 -113 C42 -95 49 -68 59 -32 Q56 -27 50 -25 C43 -54 37 -84 27 -113 Z" fill="#2a130d" opacity=".4"/>
        <path d="M30 -104 C40 -88 45 -66 52 -37" fill="none" stroke="#fff2dc" stroke-opacity=".25" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="47" cy="-43" r="1.4" fill="#ffe6b4" opacity=".5"/>

        <!-- 로켓 본체 (노즈콘·유리 현창·리벳 이음선을 실루엣 안에 클리핑) -->
        <defs>
          <clipPath id="rf-body-clip-${bay.id}">
            <path d="M0 -189 C18 -174 31 -146 35 -114 C38 -82 34 -53 24 -37 H-24 C-34 -53 -38 -82 -35 -114 C-31 -146 -18 -174 0 -189 Z"/>
          </clipPath>
        </defs>
        <path d="M0 -189 C18 -174 31 -146 35 -114 C38 -82 34 -53 24 -37 H-24 C-34 -53 -38 -82 -35 -114 C-31 -146 -18 -174 0 -189 Z" fill="#f5eddd"/>
        <g clip-path="url(#rf-body-clip-${bay.id})">
          <!-- 노즈콘 -->
          <path d="M-46 -148 Q0 -131 46 -148 V-195 H-46 Z" fill="${a}"/>
          <!-- 하단 레드 띠 -->
          <path d="M-46 -53 Q0 -43 46 -53 V-28 H-46 Z" fill="${a}"/>
          <!-- 원통 오른쪽 그늘 -->
          <path d="M8 -194 L52 -194 V-20 H20 C30 -51 35 -82 32 -115 C29 -149 22 -175 8 -194 Z" fill="#1b2a37" opacity=".16"/>
          <!-- 왼쪽 래커 하이라이트 -->
          <path d="M-24 -165 C-33 -141 -36 -108 -33 -82 C-31 -67 -28 -56 -24 -48" fill="none" stroke="#fff" stroke-opacity=".54" stroke-width="4.6" stroke-linecap="round"/>
          <path d="M-13 -172 C-19 -164 -24 -156 -27 -148" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2.2" stroke-linecap="round"/>
          <!-- 노즈콘·하단 띠의 황동 파이핑 -->
          <path d="M-42 -141 Q0 -124 42 -141" fill="none" stroke="#c9a25f" stroke-width="2.1"/>
          <path d="M-39 -50 Q0 -41 39 -50" fill="none" stroke="#f6d38a" stroke-opacity=".55" stroke-width="1.6"/>
          <!-- 패널 이음선과 리벳 -->
          <path d="M-36 -69 Q0 -61 36 -69" fill="none" stroke="#a6947d" stroke-opacity=".68" stroke-width="1.3"/>
          <g fill="#796b5a" opacity=".78">
            <circle cx="-27" cy="-69.5" r="1.35"/><circle cx="-15" cy="-67.1" r="1.35"/>
            <circle cx="15" cy="-67.1" r="1.35"/><circle cx="27" cy="-69.5" r="1.35"/>
          </g>
          <g fill="#fff" opacity=".5">
            <circle cx="-27.4" cy="-70" r=".5"/><circle cx="-15.4" cy="-67.6" r=".5"/>
            <circle cx="14.6" cy="-67.6" r=".5"/><circle cx="26.6" cy="-70" r=".5"/>
          </g>
        </g>

        <!-- 황동 현창: 이중 링 + 깊은 유리 + 하이라이트 -->
        <circle cx="0" cy="-97" r="21" fill="#b99155"/>
        <circle cx="0" cy="-97" r="21" fill="none" stroke="#6c522d" stroke-opacity=".6" stroke-width="1.1"/>
        <circle cx="0" cy="-97" r="17.5" fill="#1b3146"/>
        <circle cx="0" cy="-97" r="14.2" fill="#24465f"/>
        <path d="M-11 -105 A15 15 0 0 1 10 -109" fill="none" stroke="#80b6cb" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>
        <path d="M-10 -98 C-10 -106 -5 -110 3 -110 C0 -106 -3 -102 -4 -93 Z" fill="#c9edf5" opacity=".8"/>
        <path d="M5 -87 C10 -87 13 -91 14 -96" fill="none" stroke="#82bdd3" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>
        <circle cx="-7" cy="-103" r="2.1" fill="#fff" opacity=".85"/>
        <g fill="#70532e">
          <circle cx="0" cy="-118" r="1.2"/><circle cx="14.8" cy="-111.8" r="1.2"/>
          <circle cx="20.5" cy="-97" r="1.2"/><circle cx="14.8" cy="-82.2" r="1.2"/>
          <circle cx="0" cy="-76" r="1.2"/><circle cx="-14.8" cy="-82.2" r="1.2"/>
          <circle cx="-20.5" cy="-97" r="1.2"/><circle cx="-14.8" cy="-111.8" r="1.2"/>
        </g>
        <g fill="#f5d99e" opacity=".65">
          <circle cx="0" cy="-118.6" r=".45"/><circle cx="14.4" cy="-112.4" r=".45"/>
          <circle cx="20" cy="-97.6" r=".45"/><circle cx="14.4" cy="-82.8" r=".45"/>
          <circle cx="0" cy="-76.6" r=".45"/><circle cx="-15.4" cy="-82.8" r=".45"/>
          <circle cx="-21.1" cy="-97.6" r=".45"/><circle cx="-15.4" cy="-112.4" r=".45"/>
        </g>

        <!-- 목 칼라와 엔진 노즐 -->
        <rect x="-26" y="-40" width="52" height="10" rx="3" fill="#354858"/>
        <rect x="-26" y="-40" width="52" height="3" rx="1.5" fill="#fff" opacity=".17"/>
        <circle cx="-19" cy="-34" r="1.5" fill="#d0ad70"/><circle cx="19" cy="-34" r="1.5" fill="#d0ad70"/>
        <path d="M-15 -30 H15 L20 -19 Q10 -15 0 -15 Q-10 -15 -20 -19 Z" fill="#2b3d4e"/>
        <path d="M-13 -30 L-17 -21" fill="none" stroke="#91a8ba" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>
        <ellipse cx="0" cy="-18.5" rx="16" ry="3.2" fill="#14212d"/>
        <path d="M-11 -18 Q0 -15 11 -18" fill="none" stroke="#5a7185" stroke-opacity=".55" stroke-width="1"/>
        <ellipse cx="0" cy="-21.5" rx="39" ry="5.2" fill="#101a23" opacity=".24"/>`, 60);
    },

    astronaut(bay, item) {
      const a = esc(item.accent || '#e09a4c');
      return wrap(bay, 164, 190, `
        <!-- 등 뒤 생명유지 장치: 둥근 금속 팩과 측면 실린더 -->
        <rect x="-45" y="-124" width="90" height="78" rx="13" fill="#aebbb7" stroke="#64757a" stroke-width="1.6"/>
        <rect x="-54" y="-112" width="13" height="56" rx="6.5" fill="#8b9b9e" stroke="#5e7075" stroke-width="1.2"/>
        <rect x="41" y="-112" width="13" height="56" rx="6.5" fill="#8b9b9e" stroke="#5e7075" stroke-width="1.2"/>
        <path d="M-36 -117 C-25 -123 25 -123 36 -117" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round"/>
        <path d="M-46 -89 H-39 M-46 -82 H-39 M-46 -75 H-39 M39 -89 H46 M39 -82 H46 M39 -75 H46" fill="none" stroke="#53666d" stroke-opacity=".65" stroke-width="2" stroke-linecap="round"/>
        <rect x="-52" y="-99" width="9" height="9" rx="2.2" fill="${a}"/>
        <rect x="43" y="-99" width="9" height="9" rx="2.2" fill="${a}"/>
        <circle cx="-47.5" cy="-65" r="2.1" fill="#3c4f58"/><circle cx="47.5" cy="-65" r="2.1" fill="#3c4f58"/>

        <!-- 허리로 이어지는 주름 호스 -->
        <g fill="none" stroke-linecap="round">
          <path d="M-45 -66 C-68 -63 -71 -46 -51 -44 L-27 -43" stroke="#293c47" stroke-width="7.5"/>
          <path d="M-45 -66 C-68 -63 -71 -46 -51 -44 L-27 -43" stroke="#7f949b" stroke-width="3.4"/>
          <path d="M-49 -65 C-64 -62 -66 -53 -59 -49" stroke="#dbe6e4" stroke-opacity=".4" stroke-width="1.2"/>
          <path d="M-63 -63 L-61 -57 M-68 -57 L-62 -54 M-65 -49 L-59 -50" stroke="#293c47" stroke-width="1.5"/>
          <path d="M45 -66 C68 -63 71 -46 51 -44 L27 -43" stroke="#293c47" stroke-width="7.5"/>
          <path d="M45 -66 C68 -63 71 -46 51 -44 L27 -43" stroke="#7f949b" stroke-width="3.4"/>
          <path d="M49 -65 C64 -62 66 -53 59 -49" stroke="#dbe6e4" stroke-opacity=".4" stroke-width="1.2"/>
          <path d="M63 -63 L61 -57 M68 -57 L62 -54 M65 -49 L59 -50" stroke="#293c47" stroke-width="1.5"/>
        </g>

        <!-- 우주복 다리와 두꺼운 부츠 -->
        <g>
          <path d="M-33 -57 C-39 -46 -39 -33 -38 -21 L-11 -21 C-10 -33 -11 -46 -14 -56 Z" fill="#e9e4d8" stroke="#96a2a2" stroke-width="1.3"/>
          <path d="M-17 -56 C-14 -42 -13 -31 -13 -22 L-11 -22 C-10 -34 -11 -46 -14 -56 Z" fill="#b3bbb5" opacity=".5"/>
          <path d="M-35 -50 C-37 -44 -37 -39 -37 -34" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.6" stroke-linecap="round"/>
          <rect x="-40" y="-39" width="30" height="8" rx="4" fill="#aab5b3" stroke="#798888" stroke-width="1.1"/>
          <path d="M-33 -38 V-31 M-27 -38 V-31 M-21 -38 V-31 M-15 -38 V-31" stroke="#7e8e8e" stroke-width="1.2" opacity=".7"/>
          <path d="M-41 -23 C-43 -15 -43 -8 -39 -4 C-35 -1 -11 -1 -7 -4 C-5 -9 -6 -17 -10 -23 Z" fill="#3c4f5d" stroke="#1d2b35" stroke-width="1.2"/>
          <path d="M-42 -7 C-32 -3 -18 -3 -5 -7 L-5 -2 C-9 0 -36 0 -42 -2 Z" fill="#18232c"/>
          <rect x="-40" y="-27" width="31" height="8" rx="4" fill="#d4dbd4" stroke="#859594" stroke-width="1.2"/>
          <path d="M-38 -13 C-32 -15 -21 -15 -12 -13" fill="none" stroke="${a}" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M-34 -21 C-36 -18 -36 -14 -35 -11" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2.1" stroke-linecap="round"/>
          <circle cx="-16" cy="-8" r="1.5" fill="#9fb0b1" opacity=".65"/>
        </g>
        <g transform="scale(-1 1)">
          <path d="M-33 -57 C-39 -46 -39 -33 -38 -21 L-11 -21 C-10 -33 -11 -46 -14 -56 Z" fill="#e9e4d8" stroke="#96a2a2" stroke-width="1.3"/>
          <path d="M-17 -56 C-14 -42 -13 -31 -13 -22 L-11 -22 C-10 -34 -11 -46 -14 -56 Z" fill="#b3bbb5" opacity=".5"/>
          <path d="M-35 -50 C-37 -44 -37 -39 -37 -34" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.6" stroke-linecap="round"/>
          <rect x="-40" y="-39" width="30" height="8" rx="4" fill="#aab5b3" stroke="#798888" stroke-width="1.1"/>
          <path d="M-33 -38 V-31 M-27 -38 V-31 M-21 -38 V-31 M-15 -38 V-31" stroke="#7e8e8e" stroke-width="1.2" opacity=".7"/>
          <path d="M-41 -23 C-43 -15 -43 -8 -39 -4 C-35 -1 -11 -1 -7 -4 C-5 -9 -6 -17 -10 -23 Z" fill="#3c4f5d" stroke="#1d2b35" stroke-width="1.2"/>
          <path d="M-42 -7 C-32 -3 -18 -3 -5 -7 L-5 -2 C-9 0 -36 0 -42 -2 Z" fill="#18232c"/>
          <rect x="-40" y="-27" width="31" height="8" rx="4" fill="#d4dbd4" stroke="#859594" stroke-width="1.2"/>
          <path d="M-38 -13 C-32 -15 -21 -15 -12 -13" fill="none" stroke="${a}" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M-34 -21 C-36 -18 -36 -14 -35 -11" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2.1" stroke-linecap="round"/>
          <circle cx="-16" cy="-8" r="1.5" fill="#9fb0b1" opacity=".65"/>
        </g>

        <!-- 우주복 몸통과 하네스 -->
        <path d="M-29 -110 C-37 -105 -40 -92 -38 -78 C-36 -66 -31 -57 -26 -52 L-21 -45 H21 L26 -52 C31 -57 36 -66 38 -78 C40 -92 37 -105 29 -110 Z" fill="#ece7dc" stroke="#919e9e" stroke-width="1.3"/>
        <path d="M8 -108 C24 -101 30 -86 32 -71 C33 -61 29 -53 21 -48 C26 -58 26 -70 22 -82 C19 -94 15 -103 8 -108 Z" fill="#b7bfb9" opacity=".5"/>
        <path d="M-29 -101 C-34 -94 -35 -85 -34 -75" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>
        <path d="M-26 -107 L-19 -107 L-20 -58 L-27 -54 Z M26 -107 L19 -107 L20 -58 L27 -54 Z" fill="#5a6f7a"/>
        <path d="M-25 -101 L-21 -101 M25 -101 L21 -101" stroke="#b9c6c4" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M-26 -56 H26" stroke="#a7b3b0" stroke-width="8" stroke-linecap="round"/>
        <path d="M-26 -56 H26" stroke="#d5dcd6" stroke-width="3.5" stroke-linecap="round"/>
        <rect x="-5" y="-60" width="10" height="8" rx="2.3" fill="#617780" stroke="#3d505b" stroke-width="1"/>
        <circle cx="-2.3" cy="-56.5" r="1" fill="#e5d6b3"/><circle cx="2.3" cy="-56.5" r="1" fill="#e5d6b3"/>

        <!-- 앞가슴 컨트롤 팩: 작은 모니터, 노브, 상태 표시 -->
        <g>
          <rect x="-24" y="-100" width="48" height="35" rx="7" fill="#c5cfca" stroke="#738487" stroke-width="1.6"/>
          <rect x="-20" y="-96" width="40" height="26" rx="4" fill="#213440"/>
          <rect x="-17.5" y="-93.5" width="23" height="13" rx="2" fill="#10232d" stroke="#49616d" stroke-width=".9"/>
          <path d="M-14 -85.2 L-9.5 -89 L-5 -86.2 L0 -92 L4 -88.5" fill="none" stroke="#7bd6c7" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="-12" cy="-88.2" r="1" fill="#f6d06b"/>
          <circle cx="10.5" cy="-91.5" r="3.4" fill="${a}"/><circle cx="10.5" cy="-91.5" r="1.4" fill="#fff2d5" opacity=".8"/>
          <rect x="15.5" y="-94" width="2.8" height="7" rx="1.2" fill="#d9c98e"/>
          <rect x="7.2" y="-83" width="12.2" height="4" rx="1.5" fill="#68828c"/>
          <rect x="-16" y="-77" width="6.5" height="3.3" rx="1.2" fill="#e3a54c"/>
          <rect x="-7" y="-77" width="6.5" height="3.3" rx="1.2" fill="#70b5a9"/>
          <rect x="2" y="-77" width="6.5" height="3.3" rx="1.2" fill="#db6a57"/>
          <path d="M12 -76.5 H19" stroke="#8b9da2" stroke-width="1.8" stroke-linecap="round"/>
          <circle cx="-19.5" cy="-70" r="1.1" fill="#738388"/><circle cx="19.5" cy="-70" r="1.1" fill="#738388"/>
          <path d="M-17 -97.5 Q0 -99 17 -97.5" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round"/>
        </g>

        <!-- 왼팔: 힘을 뺀 채 아래로 내린 팔 -->
        <g>
          <path d="M-34 -102 L-53 -82" fill="none" stroke="#96a3a3" stroke-width="19" stroke-linecap="round"/>
          <path d="M-34 -102 L-53 -82" fill="none" stroke="#eae5d9" stroke-width="15.8" stroke-linecap="round"/>
          <path d="M-39 -102 L-48 -93" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
          <path d="M-53 -82 L-55 -60" fill="none" stroke="#96a3a3" stroke-width="17" stroke-linecap="round"/>
          <path d="M-53 -82 L-55 -60" fill="none" stroke="#eae5d9" stroke-width="13.8" stroke-linecap="round"/>
          <path d="M-59 -80 L-60 -65" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="-53" cy="-81" r="8.3" fill="#8b9a9b" stroke="#566970" stroke-width="1.3"/>
          <circle cx="-53" cy="-81" r="4.2" fill="#c6d0cb"/>
          <circle cx="-54.2" cy="-82.2" r="1.2" fill="#fff" opacity=".7"/>
          <rect x="-61" y="-58" width="15" height="9" rx="4" fill="${a}" stroke="#8d562b" stroke-width="1.1" transform="rotate(-5 -53 -54)"/>
        </g>
        <!-- 왼쪽 장갑: 손가락을 살짝 구부린 편안한 손 -->
        <g>
          <rect x="-62.5" y="-49" width="4.6" height="13" rx="2.3" fill="${a}" stroke="#7b4a25" stroke-width="1"/>
          <rect x="-57.3" y="-50" width="4.6" height="15" rx="2.3" fill="${a}" stroke="#7b4a25" stroke-width="1"/>
          <rect x="-52.1" y="-50" width="4.6" height="14.5" rx="2.3" fill="${a}" stroke="#7b4a25" stroke-width="1"/>
          <rect x="-46.9" y="-48" width="4.4" height="12" rx="2.2" fill="${a}" stroke="#7b4a25" stroke-width="1"/>
          <path d="M-62 -51 C-67 -52 -69 -47 -66 -42 C-63 -39 -60 -41 -59 -44 Z" fill="${a}" stroke="#7b4a25" stroke-width="1.1"/>
          <path d="M-64 -61 C-66 -55 -65 -50 -61 -47 C-58 -44 -54 -44 -51 -47 C-47 -50 -46 -55 -48 -62 Z" fill="${a}" stroke="#7b4a25" stroke-width="1.2"/>
          <path d="M-60 -57 C-57 -58 -53 -58 -50 -56" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2.3" stroke-linecap="round"/>
          <path d="M-60 -49 C-57 -47 -53 -47 -50 -49" fill="none" stroke="#7b4a25" stroke-opacity=".4" stroke-width="1.5" stroke-linecap="round"/>
        </g>
        <circle cx="-35" cy="-101" r="10" fill="#cbd5d0" stroke="#879697" stroke-width="1.4"/>
        <circle cx="-35" cy="-101" r="5.4" fill="${a}"/>
        <circle cx="-36.3" cy="-102.3" r="1.7" fill="#fff2d5" opacity=".7"/>

        <!-- 오른팔: 손을 들어 인사하는 팔 -->
        <g>
          <path d="M34 -102 L53 -115" fill="none" stroke="#96a3a3" stroke-width="19" stroke-linecap="round"/>
          <path d="M34 -102 L53 -115" fill="none" stroke="#eae5d9" stroke-width="15.8" stroke-linecap="round"/>
          <path d="M39 -103 L47 -108" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
          <path d="M53 -115 L60 -135" fill="none" stroke="#96a3a3" stroke-width="17" stroke-linecap="round"/>
          <path d="M53 -115 L60 -135" fill="none" stroke="#eae5d9" stroke-width="13.8" stroke-linecap="round"/>
          <path d="M56 -117 L61 -131" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="53.5" cy="-115" r="8.3" fill="#8b9a9b" stroke="#566970" stroke-width="1.3"/>
          <circle cx="53.5" cy="-115" r="4.2" fill="#c6d0cb"/>
          <circle cx="52.3" cy="-116.2" r="1.2" fill="#fff" opacity=".7"/>
          <g transform="rotate(27 43 -108)">
            <rect x="38" y="-111.5" width="10" height="7" rx="2" fill="${a}" stroke="#9a5f30" stroke-width=".9"/>
            <path d="M41.5 -109.7 L44 -108 L41.5 -106.3" fill="none" stroke="#fff3da" stroke-width="1.2" stroke-linecap="round"/>
          </g>
        </g>
        <!-- 오른쪽 장갑: 다섯 손가락을 편 인사 손 -->
        <g>
          <rect x="52.6" y="-163.5" width="5" height="16" rx="2.5" fill="${a}" stroke="#7b4a25" stroke-width="1"/>
          <rect x="58.1" y="-166.5" width="5.2" height="19" rx="2.6" fill="${a}" stroke="#7b4a25" stroke-width="1"/>
          <rect x="63.8" y="-164.5" width="5.2" height="17" rx="2.6" fill="${a}" stroke="#7b4a25" stroke-width="1"/>
          <rect x="69.3" y="-160.5" width="4.8" height="14" rx="2.4" fill="${a}" stroke="#7b4a25" stroke-width="1"/>
          <path d="M53 -147 C49 -151 45 -149 45 -144 C45 -139 50 -137 54 -140 Z" fill="${a}" stroke="#7b4a25" stroke-width="1.1"/>
          <path d="M52 -151 C52 -155 54.5 -157 58 -157 H68 C72 -156 74 -152 73 -147 L70 -137 C69 -132 55 -132 53 -138 Z" fill="${a}" stroke="#7b4a25" stroke-width="1.2"/>
          <path d="M57 -153 C61 -155 66 -155 69 -152" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M57 -145.5 C60 -143.5 64 -143.5 67 -145.5" fill="none" stroke="#7b4a25" stroke-opacity=".38" stroke-width="1.5" stroke-linecap="round"/>
        </g>
        <g transform="rotate(11 60 -135)">
          <rect x="51" y="-140" width="18" height="9" rx="4.2" fill="#61767e" stroke="#344953" stroke-width="1.2"/>
          <path d="M55 -137.5 H65" stroke="#d7dfd9" stroke-width="1.7" stroke-linecap="round" opacity=".8"/>
        </g>
        <circle cx="35" cy="-101" r="10" fill="#cbd5d0" stroke="#879697" stroke-width="1.4"/>
        <circle cx="35" cy="-101" r="5.4" fill="${a}"/>
        <circle cx="33.7" cy="-102.3" r="1.7" fill="#fff2d5" opacity=".7"/>

        <!-- 목 링과 헬멧 옆 통신 캡 -->
        <rect x="-25" y="-116" width="50" height="12" rx="6" fill="#8c9da0" stroke="#52666e" stroke-width="1.5"/>
        <path d="M-19 -112 H19" stroke="#d7dfd9" stroke-width="2" stroke-linecap="round" opacity=".7"/>
        <rect x="-22" y="-113" width="8" height="6" rx="2" fill="${a}"/>
        <circle cx="20" cy="-110" r="1.5" fill="#e9dcc0"/>
        <path d="M41 -151 V-169" fill="none" stroke="#6e838c" stroke-width="2.3" stroke-linecap="round"/>
        <circle cx="41" cy="-171" r="2.7" fill="${a}"/>
        <rect x="-45" y="-156" width="11" height="25" rx="5.5" fill="#7e949b" stroke="#3e515c" stroke-width="1.5"/>
        <rect x="34" y="-156" width="11" height="25" rx="5.5" fill="#7e949b" stroke="#3e515c" stroke-width="1.5"/>
        <circle cx="-39.5" cy="-148" r="2.3" fill="${a}"/><circle cx="-39.5" cy="-138" r="1.3" fill="#d9e1dd"/>
        <circle cx="39.5" cy="-148" r="2.3" fill="${a}"/><circle cx="39.5" cy="-138" r="1.3" fill="#d9e1dd"/>

        <!-- 큰 헬멧 셸과 금빛 바이저 -->
        <circle cx="0" cy="-145" r="38" fill="#f2ede2" stroke="#8e9a9a" stroke-width="1.8"/>
        <path d="M-29 -164 C-20 -177 -3 -183 13 -180" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="5" stroke-linecap="round"/>
        <path d="M21 -174 C37 -161 41 -141 33 -125 C26 -114 14 -108 2 -107 C20 -109 33 -124 35 -145 C36 -158 30 -168 21 -174 Z" fill="#aeb7b2" opacity=".55"/>
        <path d="M-36 -137 C-33 -124 -23 -115 -11 -112" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="2.8" stroke-linecap="round"/>
        <rect x="-28" y="-164" width="56" height="42" rx="21" fill="#3c4d59" stroke="#15232d" stroke-width="2"/>
        <rect x="-24.5" y="-160.5" width="49" height="35" rx="17.5" fill="#c98d33"/>
        <path d="M-23 -144 C-23 -154 -13 -160 1 -160 C15 -160 24 -151 23 -141 C17 -150 6 -153 -5 -150 C-13 -148 -19 -145 -23 -144 Z" fill="#e9b65b" opacity=".85"/>
        <path d="M-20 -153 C-14 -160 -4 -162 6 -160 C-1 -160 -11 -157 -17 -151 Z" fill="#fff4d0" opacity=".7"/>
        <path d="M-18 -134 C-7 -127 9 -127 19 -133 C8 -129 -6 -130 -18 -134 Z" fill="#6dc3d7" opacity=".46"/>
        <path d="M10 -127 C18 -129 24 -136 24 -145 C25 -134 19 -127 10 -127 Z" fill="#7f551f" opacity=".5"/>
        <path d="M-9 -146 L-7.2 -143.2 L-4 -142 L-7.2 -140.8 L-9 -138 L-10.8 -140.8 L-14 -142 L-10.8 -143.2 Z" fill="#fff8df" opacity=".85"/>
        <circle cx="8" cy="-153.5" r="2.2" fill="#fff8df" opacity=".65"/>
        <circle cx="16" cy="-143.5" r="1" fill="#fff8df" opacity=".55"/>
        <path d="M-22 -154 C-17 -162 -8 -166 2 -166" fill="none" stroke="#8296a0" stroke-opacity=".8" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="-23.5" cy="-158.5" r="1.1" fill="#aab8b8"/><circle cx="23.5" cy="-158.5" r="1.1" fill="#aab8b8"/>
        <circle cx="-23.5" cy="-127.5" r="1.1" fill="#aab8b8"/><circle cx="23.5" cy="-127.5" r="1.1" fill="#aab8b8"/>
        <path d="M-32 -125 L-28 -122.5 M32 -125 L28 -122.5" stroke="#9eaaa8" stroke-width="1.6" stroke-linecap="round"/>
        <g fill="#95a4a6">
          <circle cx="-34.5" cy="-120" r="1" opacity=".65"/><circle cx="34.5" cy="-120" r="1" opacity=".65"/>
        </g>`, 48);
    },

    matryoshka(bay, item) {
      const a = esc(item.accent || '#c94c42');
      const sil = 'M0 -171 C20 -171 32 -158 32 -141 C32 -130 34 -121 42 -111 C62 -85 66 -43 47 -10 Q41 0 27 0 H-27 Q-41 0 -47 -10 C-66 -43 -62 -85 -42 -111 C-34 -121 -32 -130 -32 -141 C-32 -158 -20 -171 0 -171 Z';
      const flower = (x, y, r, c1, c2) => {
        let petals = '';
        for (let i = 0; i < 5; i++) {
          const ang = (-90 + i * 72) * Math.PI / 180;
          petals += `<circle cx="${(Math.cos(ang) * r * .62).toFixed(2)}" cy="${(Math.sin(ang) * r * .62).toFixed(2)}" r="${(r * .5).toFixed(2)}" fill="${c1}"/>`;
        }
        return `<g transform="translate(${x} ${y})">${petals}<circle r="${(r * .42).toFixed(2)}" fill="${c2}"/><circle cx="${(-r * .12).toFixed(2)}" cy="${(-r * .17).toFixed(2)}" r="${(r * .13).toFixed(2)}" fill="#fff" opacity=".45"/></g>`;
      };
      const doll = (key, outer, scarf) => `
        <defs><clipPath id="mv-clip-${key}-${bay.id}"><path d="${sil}"/></clipPath></defs>
        <path d="${sil}" fill="${outer}"/>
        <g clip-path="url(#mv-clip-${key}-${bay.id})">
          <!-- 래커 원통의 오른쪽 그늘과 바닥 접지 그림자 -->
          <path d="M12 -174 C34 -156 34 -131 45 -108 C69 -74 65 -29 34 -4 C48 -28 50 -64 38 -91 C28 -113 20 -127 18 -147 C17 -158 15 -167 12 -174 Z" fill="#1d100c" opacity=".23"/>
          <ellipse cx="0" cy="-9" rx="56" ry="9" fill="#1b100c" opacity=".28"/>
          <path d="M-42 -95 C-55 -68 -55 -42 -44 -21" fill="none" stroke="#fff" stroke-opacity=".23" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M-25 -167 C-30 -160 -32 -152 -32 -145" fill="none" stroke="#fff" stroke-opacity=".27" stroke-width="2.4" stroke-linecap="round"/>
          <!-- 앞치마: 크림 바탕 + 가는 금 테두리 + 원단 그늘 -->
          <path d="M-31 -88 Q0 -95 31 -88 C36 -66 39 -37 33 -12 Q31 -6 23 -6 H-23 Q-31 -6 -33 -12 C-39 -37 -36 -66 -31 -88 Z" fill="#f9efd9"/>
          <path d="M-27 -83 Q0 -89 27 -83 C31 -62 33 -38 27 -16" fill="none" stroke="#d3ac6a" stroke-opacity=".65" stroke-width="1.25"/>
          <path d="M-27 -15 Q0 -8 27 -15" fill="none" stroke="#c4a675" stroke-opacity=".42" stroke-width="1.1"/>
          <!-- 자수 꽃다발: 큰 꽃 한 송이 + 작은 꽃 두 송이 + 잎사귀 -->
          <path d="M-7 -54 C-15 -59 -23 -55 -25 -47 C-17 -45 -11 -48 -7 -54 Z" fill="#527d69"/>
          <path d="M7 -54 C15 -59 23 -55 25 -47 C17 -45 11 -48 7 -54 Z" fill="#3e6b5a"/>
          <path d="M-4 -77 C-11 -80 -17 -76 -18 -70 C-12 -68 -7 -71 -4 -77 Z" fill="#6f9981"/>
          <path d="M4 -77 C11 -80 17 -76 18 -70 C12 -68 7 -71 4 -77 Z" fill="#527d69"/>
          <path d="M0 -19 l2.1 2.1 -2.1 2.1 -2.1 -2.1 Z" fill="#d6a451" opacity=".85"/>
          ${flower(0, -52, 11, '#d36e58', '#e8b34e')}
          ${flower(-18, -34, 6.2, '#e1aa4e', '#b85846')}
          ${flower(18, -34, 6.2, '#e1aa4e', '#b85846')}
          ${flower(0, -27, 4.4, '#5d8873', '#efcf85')}
          <g fill="#d6a451">
            <circle cx="-20" cy="-66" r="1.15"/><circle cx="20" cy="-66" r="1.15"/>
            <circle cx="-25" cy="-23" r="1.1"/><circle cx="25" cy="-23" r="1.1"/>
          </g>
          <!-- 스카프에 둘러싸인 얼굴 -->
          <path d="M0 -153 C14 -153 23 -141 23 -127 C23 -113 13 -104 0 -104 C-13 -104 -23 -113 -23 -127 C-23 -141 -14 -153 0 -153 Z" fill="#fae5cc"/>
          <path d="M8 -153 C19 -146 23 -137 23 -127 C23 -114 14 -105 2 -104 C11 -113 14 -125 13 -138 C12 -145 10 -150 8 -153 Z" fill="#a3634a" opacity=".14"/>
          <!-- 머리칼 앞머리와 관자머리 -->
          <path d="M-21 -138 Q-13 -150 0 -151 Q14 -150 21 -138 Q12 -144 6 -140 Q0 -145 -6 -140 Q-13 -144 -21 -138 Z" fill="#65402b"/>
          <path d="M-20 -136 Q-23 -126 -20 -118 M20 -136 Q23 -126 20 -118" fill="none" stroke="#65402b" stroke-width="2.2" stroke-linecap="round"/>
          <!-- 눈·눈썹·코·볼터치·입술 -->
          <path d="M-12 -134 Q-8 -136 -4 -134 M4 -134 Q8 -136 12 -134" fill="none" stroke="#6c4936" stroke-opacity=".7" stroke-width="1.35" stroke-linecap="round"/>
          <ellipse cx="-8" cy="-126" rx="2.25" ry="2.85" fill="#2b1d17"/><ellipse cx="8" cy="-126" rx="2.25" ry="2.85" fill="#2b1d17"/>
          <circle cx="-8.7" cy="-127" r=".8" fill="#fff"/><circle cx="7.3" cy="-127" r=".8" fill="#fff"/>
          <path d="M-1.4 -121.3 Q0 -120 1.4 -121.3" fill="none" stroke="#ad7460" stroke-width="1.25" stroke-linecap="round"/>
          <ellipse cx="-14.3" cy="-117.5" rx="4.1" ry="2.6" fill="#de7e72" opacity=".38"/><ellipse cx="14.3" cy="-117.5" rx="4.1" ry="2.6" fill="#de7e72" opacity=".38"/>
          <path d="M-4.2 -114.5 Q-2 -116.2 0 -114.5 Q2 -116.2 4.2 -114.5 Q2 -110.6 0 -110.6 Q-2 -110.6 -4.2 -114.5 Z" fill="#bd4f48"/>
          <path d="M-2.4 -114.1 Q0 -115 2.4 -114.1" fill="none" stroke="#f4b1a4" stroke-opacity=".55" stroke-width=".65" stroke-linecap="round"/>
          <!-- 두건 가장자리 금단추와 접힌 주름 -->
          <path d="M0 -161 C-17 -161 -30 -147 -30 -129 M0 -161 C17 -161 30 -147 30 -129" fill="none" stroke="${scarf}" stroke-width="3" stroke-linecap="round"/>
          <path d="M-28 -143 C-23 -152 -15 -158 -7 -160" fill="none" stroke="#fff" stroke-opacity=".26" stroke-width="1.3" stroke-linecap="round"/>
          <path d="M-29 -121 C-30 -129 -29 -137 -26 -143 M29 -121 C30 -129 29 -137 26 -143" fill="none" stroke="#42160f" stroke-opacity=".2" stroke-width="1.25" stroke-linecap="round"/>
          <path d="M-17 -156 C-23 -151 -26 -146 -28 -140" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1.1" stroke-linecap="round"/>
          <!-- 목 스카프 띠와 매듭, 늘어진 끝단 -->
          <path d="M-34 -111 Q-18 -102 0 -102 Q18 -102 34 -111 L37 -99 Q18 -88 0 -88 Q-18 -88 -37 -99 Z" fill="${scarf}"/>
          <path d="M-31 -106 Q0 -93 31 -106" fill="none" stroke="#6b461b" stroke-opacity=".2" stroke-width="1.5"/>
          <path d="M-5 -87 L-9 -74 L-3 -78 L1 -88 Z" fill="${scarf}"/>
          <path d="M4 -87 L10 -76 L10 -84 L2 -89 Z" fill="${scarf}"/><path d="M4 -87 L10 -76 L10 -84 L2 -89 Z" fill="#4c2c0e" opacity=".16"/>
          <path d="M-7 -94 Q0 -90 7 -94 L10 -83 Q4 -78 0 -80 Q-5 -78 -10 -83 Z" fill="${scarf}"/>
          <circle cx="0" cy="-91" r="4.6" fill="${scarf}"/>
          <path d="M-3 -93 Q0 -95 3 -93" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="1.2" stroke-linecap="round"/>
          <path d="M-27 -105 Q-20 -103 -14 -101" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="1.2" stroke-linecap="round"/>
        </g>`;

      return wrap(bay, 184, 190, `
        <!-- 큰 마트료시카: 붉은 래커 몸체, 금빛 스카프, 자수 앞치마 -->
        <g transform="translate(-24 0)">${doll('big', a, '#e8bd5d')}</g>
        <!-- 작은 인형이 큰 인형 앞에 놓이며 남기는 접지 그림자 -->
        <ellipse cx="20" cy="-3.5" rx="25" ry="7" fill="#1c110d" opacity=".2"/>
        <!-- 작은 마트료시카: 청록 래커, 같은 문양을 축소해 통일감 있게 -->
        <g transform="translate(49 0) scale(.65)">${doll('small', '#3f7068', '#e8c06a')}</g>`, 68);
    },

    robot(bay, item) {
      const a = esc(item.accent || '#5d8499');
      return wrap(bay, 180, 198, `
        <!-- 코일 안테나와 빨간 공 -->
        <path d="M0 -165 V-188" fill="none" stroke="#a88647" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M-5.5 -170 L5.5 -174 L-5.5 -178 L5.5 -182" fill="none" stroke="#f0d18a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="0" cy="-188" r="6.5" fill="#d95646" stroke="#712b25" stroke-width="1.3"/>
        <circle cx="-2" cy="-190.2" r="1.8" fill="#fff" opacity=".6"/>

        <!-- 오른쪽 허리에 달린 태엽 열쇠: 나비 모양의 두 고리 -->
        <path d="M32 -54 L60 -56" fill="none" stroke="#7e5c2d" stroke-width="7.4" stroke-linecap="round"/>
        <path d="M32 -54 L60 -56" fill="none" stroke="#dfb76a" stroke-width="4.4" stroke-linecap="round"/>
        <path fill-rule="evenodd" d="M59 -56 C63 -68 77 -77 86 -68 C93 -60 86 -49 76 -50 C68 -51 63 -54 59 -56 Z M64 -58 C69 -65 77 -71 82 -65 C86 -60 81 -54 75 -54 C70 -55 66 -56 64 -58 Z" fill="#d7af62" stroke="#79572c" stroke-width="1.4" stroke-linejoin="round"/>
        <path fill-rule="evenodd" d="M59 -56 C66 -49 79 -43 86 -50 C92 -57 86 -67 77 -67 C69 -66 63 -60 59 -56 Z M64 -57 C68 -60 74 -63 79 -61 C83 -58 82 -53 77 -52 C71 -53 67 -55 64 -57 Z" fill="#d7af62" stroke="#79572c" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M67 -67 C72 -70 77 -69 81 -65 M67 -48 C72 -46 77 -46 82 -51" fill="none" stroke="#fff1c7" stroke-opacity=".48" stroke-width="2" stroke-linecap="round"/>
        <circle cx="59.5" cy="-56" r="6.3" fill="#b58c47" stroke="#725126" stroke-width="1.3"/>
        <circle cx="58" cy="-57.8" r="1.8" fill="#fff0c7" opacity=".55"/>

        <!-- 양철 다리 -->
        <rect x="-30" y="-45" width="22" height="35" rx="7" fill="${a}" stroke="#15252f" stroke-width="1.6"/>
        <rect x="8" y="-45" width="22" height="34" rx="7" fill="${a}" stroke="#15252f" stroke-width="1.6"/>
        <rect x="-16" y="-43" width="7" height="31" rx="3" fill="#04131c" opacity=".25"/>
        <rect x="23" y="-43" width="6" height="30" rx="3" fill="#04131c" opacity=".25"/>
        <rect x="-26.5" y="-41" width="3.2" height="21" rx="1.6" fill="#fff" opacity=".17"/>
        <rect x="11.5" y="-40" width="3" height="21" rx="1.5" fill="#fff" opacity=".13"/>
        <circle cx="-19" cy="-26" r="3.4" fill="#d9b05e" stroke="#6d4e27" stroke-width="1"/>
        <circle cx="19" cy="-26" r="3.4" fill="#d9b05e" stroke="#6d4e27" stroke-width="1"/>
        <circle cx="-20.1" cy="-27.2" r="1" fill="#fff3d0" opacity=".6"/><circle cx="17.9" cy="-27.2" r="1" fill="#fff3d0" opacity=".6"/>

        <!-- 큰 양철 부츠 -->
        <g>
          <path d="M-38 -15 C-41 -11 -41 -6 -38 -3 L-38 0 H-5 C-4 -3 -4 -8 -7 -13 C-10 -18 -18 -20 -28 -18 C-33 -18 -36 -17 -38 -15 Z" fill="#304753" stroke="#15242e" stroke-width="1.5"/>
          <rect x="-38" y="-5" width="34" height="5" rx="2.5" fill="#17242e"/>
          <path d="M-38 -11 C-34 -15 -26 -16 -22 -12 L-22 -5 H-38 Z" fill="#d5ac60" stroke="#79582d" stroke-width="1.1"/>
          <path d="M-34 -11.5 C-31 -13.5 -27 -13.5 -25 -11.5" fill="none" stroke="#fff0c5" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/>
          <circle cx="-31.5" cy="-8.5" r="1.2" fill="#7d5c2d" opacity=".6"/>
          <path d="M-22 -15 C-18 -17 -12 -17 -8 -14" fill="none" stroke="#fff" stroke-opacity=".15" stroke-width="2.2" stroke-linecap="round"/>
        </g>
        <g transform="scale(-1 1)">
          <path d="M-38 -15 C-41 -11 -41 -6 -38 -3 L-38 0 H-5 C-4 -3 -4 -8 -7 -13 C-10 -18 -18 -20 -28 -18 C-33 -18 -36 -17 -38 -15 Z" fill="#304753" stroke="#15242e" stroke-width="1.5"/>
          <rect x="-38" y="-5" width="34" height="5" rx="2.5" fill="#17242e"/>
          <path d="M-38 -11 C-34 -15 -26 -16 -22 -12 L-22 -5 H-38 Z" fill="#d5ac60" stroke="#79582d" stroke-width="1.1"/>
          <path d="M-34 -11.5 C-31 -13.5 -27 -13.5 -25 -11.5" fill="none" stroke="#fff0c5" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/>
          <circle cx="-31.5" cy="-8.5" r="1.2" fill="#7d5c2d" opacity=".6"/>
          <path d="M-22 -15 C-18 -17 -12 -17 -8 -14" fill="none" stroke="#fff" stroke-opacity=".15" stroke-width="2.2" stroke-linecap="round"/>
        </g>

        <!-- 레트로 양철 몸통 -->
        <rect x="-40" y="-107" width="80" height="64" rx="13" fill="${a}" stroke="#13232d" stroke-width="1.8"/>
        <path d="M-28 -101 C-16 -105 16 -105 28 -101" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M21 -104 C33 -99 36 -88 36 -76 L36 -50 C36 -45 31 -43 26 -43 C31 -55 30 -74 26 -87 C24 -95 22 -100 21 -104 Z" fill="#03111a" opacity=".23"/>
        <rect x="-31" y="-96" width="62" height="47" rx="8" fill="#233642" stroke="#10212b" stroke-width="1.6"/>
        <path d="M-27 -92 H27" fill="none" stroke="#899fa7" stroke-opacity=".28" stroke-width="1.4" stroke-linecap="round"/>
        <circle cx="-34" cy="-100" r="1.7" fill="#e8ca86" opacity=".55"/><circle cx="34" cy="-100" r="1.7" fill="#e8ca86" opacity=".55"/>
        <circle cx="-34" cy="-50" r="1.5" fill="#e8ca86" opacity=".45"/><circle cx="34" cy="-50" r="1.5" fill="#e8ca86" opacity=".45"/>

        <!-- 아날로그 압력 계기 -->
        <circle cx="-12" cy="-72" r="16.2" fill="#d9b05e" stroke="#6d4e27" stroke-width="1.5"/>
        <circle cx="-12" cy="-72" r="12.2" fill="#f6ebd3" stroke="#8c6a3b" stroke-width="1.1"/>
        <path d="M-20.5 -79.5 A12 12 0 0 1 -4 -80" fill="none" stroke="#817259" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M-12 -81.2 V-78.9 M-17.8 -79.9 L-16.5 -77.9 M-6.2 -79.9 L-7.5 -77.9" fill="none" stroke="#8b7758" stroke-width="1.45" stroke-linecap="round"/>
        <path d="M-12 -72 L-4.8 -80.2" fill="none" stroke="#c34e3d" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="-12" cy="-72" r="2.7" fill="#334652"/>
        <circle cx="-12.8" cy="-72.8" r=".9" fill="#fff" opacity=".55"/>
        <path d="M-21.5 -77.5 C-19 -83 -12.5 -86 -6.5 -84" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.1" stroke-linecap="round"/>

        <!-- 작은 노브, 신호등, 슬라이더 -->
        <circle cx="15" cy="-85" r="5.7" fill="#d9b05e" stroke="#6f5029" stroke-width="1.2"/>
        <circle cx="15" cy="-85" r="3.5" fill="#f4e8cf"/>
        <path d="M15 -85 L18.1 -88.1" fill="none" stroke="#b84b3c" stroke-width="1.7" stroke-linecap="round"/>
        <circle cx="12.5" cy="-86.8" r=".8" fill="#fff" opacity=".6"/>
        <circle cx="8" cy="-69.5" r="2.9" fill="#dc6852" stroke="#793630" stroke-width=".8"/>
        <circle cx="15.5" cy="-69.5" r="2.9" fill="#e7bd60" stroke="#7d642e" stroke-width=".8"/>
        <circle cx="23" cy="-69.5" r="2.9" fill="#70bfa2" stroke="#2d6657" stroke-width=".8"/>
        <circle cx="7.1" cy="-70.6" r=".8" fill="#fff" opacity=".5"/><circle cx="14.6" cy="-70.6" r=".8" fill="#fff" opacity=".5"/><circle cx="22.1" cy="-70.6" r=".8" fill="#fff" opacity=".5"/>
        <path d="M5 -58.5 H27" fill="none" stroke="#6c8792" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M6 -62 V-58.5 M27 -62 V-58.5" fill="none" stroke="#a7bbc0" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>
        <rect x="13.5" y="-62" width="5.5" height="7" rx="2.2" fill="#d9b05e" stroke="#6e502a" stroke-width="1"/>
        <circle cx="-26" cy="-91" r="1.4" fill="#92a7ae" opacity=".75"/><circle cx="26" cy="-91" r="1.4" fill="#92a7ae" opacity=".75"/>
        <circle cx="-26" cy="-51" r="1.4" fill="#92a7ae" opacity=".7"/><circle cx="26" cy="-51" r="1.4" fill="#92a7ae" opacity=".7"/>

        <!-- 골반 띠와 황동 걸쇠 -->
        <rect x="-31" y="-49" width="62" height="9" rx="4.5" fill="#304853" stroke="#14242e" stroke-width="1.4"/>
        <path d="M-24 -45 H24" fill="none" stroke="#b7c8c9" stroke-opacity=".3" stroke-width="1.6" stroke-linecap="round"/>
        <rect x="-6" y="-51" width="12" height="11" rx="3" fill="#d5ab5d" stroke="#73522a" stroke-width="1.2"/>
        <path d="M-2 -45.5 H2" fill="none" stroke="#73522a" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="-21" cy="-44.5" r="1.3" fill="#d9b05e"/><circle cx="21" cy="-44.5" r="1.3" fill="#d9b05e"/>

        <!-- 왼팔: 어깨와 팔꿈치 관절, 벌린 집게 손 -->
        <g>
          <path d="M-42 -89 L-58 -77" fill="none" stroke="#192d3a" stroke-width="15" stroke-linecap="round"/>
          <path d="M-42 -89 L-58 -77" fill="none" stroke="${a}" stroke-width="11.2" stroke-linecap="round"/>
          <path d="M-46 -88 L-54 -82" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="-58.5" cy="-76.5" r="8.2" fill="#233844" stroke="#10212a" stroke-width="1.5"/>
          <circle cx="-58.5" cy="-76.5" r="5" fill="#d6ad60" stroke="#72522a" stroke-width="1"/>
          <circle cx="-59.8" cy="-78" r="1.4" fill="#fff0c6" opacity=".55"/>
          <path d="M-59 -74 L-60 -53" fill="none" stroke="#192d3a" stroke-width="13.6" stroke-linecap="round"/>
          <path d="M-59 -74 L-60 -53" fill="none" stroke="${a}" stroke-width="9.8" stroke-linecap="round"/>
          <path d="M-63 -70 L-63.5 -59" fill="none" stroke="#fff" stroke-opacity=".15" stroke-width="2.2" stroke-linecap="round"/>
          <rect x="-67.5" y="-55" width="15" height="8.2" rx="3.2" fill="#d7ae61" stroke="#735128" stroke-width="1.2"/>
          <path d="M-64 -51.6 H-56" fill="none" stroke="#fff0c4" stroke-opacity=".45" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M-67 -48 C-74 -43 -74 -33 -68 -28 C-65 -25 -61 -28 -62 -32 M-53 -48 C-46 -43 -46 -33 -52 -28 C-55 -25 -59 -28 -58 -32" fill="none" stroke="#6f5029" stroke-width="6.8" stroke-linecap="round"/>
          <path d="M-67 -48 C-74 -43 -74 -33 -68 -28 C-65 -25 -61 -28 -62 -32 M-53 -48 C-46 -43 -46 -33 -52 -28 C-55 -25 -59 -28 -58 -32" fill="none" stroke="#d9b160" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M-70 -41 C-70 -36 -68 -32 -65 -30 M-49 -41 C-49 -36 -51 -32 -54 -30" fill="none" stroke="#fff2c7" stroke-opacity=".45" stroke-width="1.25" stroke-linecap="round"/>
        </g>
        <circle cx="-41.5" cy="-91" r="10.4" fill="#263a46" stroke="#11202a" stroke-width="1.6"/>
        <circle cx="-41.5" cy="-91" r="7.1" fill="${a}"/>
        <circle cx="-41.5" cy="-91" r="3.3" fill="#d9b05e" stroke="#725129" stroke-width=".9"/>
        <circle cx="-42.7" cy="-92.2" r=".95" fill="#fff" opacity=".55"/>

        <!-- 오른팔: 바깥으로 들고 위로 접은 팔 -->
        <g>
          <path d="M43 -93 L59 -90" fill="none" stroke="#192d3a" stroke-width="15" stroke-linecap="round"/>
          <path d="M43 -93 L59 -90" fill="none" stroke="${a}" stroke-width="11.2" stroke-linecap="round"/>
          <path d="M47 -95 L54 -93" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="61" cy="-90" r="8.2" fill="#233844" stroke="#10212a" stroke-width="1.5"/>
          <circle cx="61" cy="-90" r="5" fill="#d6ad60" stroke="#72522a" stroke-width="1"/>
          <circle cx="59.8" cy="-91.5" r="1.4" fill="#fff0c6" opacity=".55"/>
          <path d="M61 -89 L67 -110" fill="none" stroke="#192d3a" stroke-width="13.6" stroke-linecap="round"/>
          <path d="M61 -89 L67 -110" fill="none" stroke="${a}" stroke-width="9.8" stroke-linecap="round"/>
          <path d="M64 -92 L68 -105" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2.2" stroke-linecap="round"/>
          <rect x="60.2" y="-115" width="15" height="8.2" rx="3.2" fill="#d7ae61" stroke="#735128" stroke-width="1.2" transform="rotate(14 67.7 -110.9)"/>
          <path d="M63.5 -113.8 L70 -112" fill="none" stroke="#fff0c4" stroke-opacity=".45" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M64 -113 C56 -117 56 -127 64 -131 M72.5 -113 C80.5 -118 80 -128 72.5 -132" fill="none" stroke="#6f5029" stroke-width="6.8" stroke-linecap="round"/>
          <path d="M64 -113 C56 -117 56 -127 64 -131 M72.5 -113 C80.5 -118 80 -128 72.5 -132" fill="none" stroke="#d9b160" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M61 -118 C60 -122 61 -126 64 -128 M75 -118 C77 -122 77 -127 74 -129" fill="none" stroke="#fff2c7" stroke-opacity=".45" stroke-width="1.25" stroke-linecap="round"/>
        </g>
        <circle cx="42" cy="-93" r="10.4" fill="#263a46" stroke="#11202a" stroke-width="1.6"/>
        <circle cx="42" cy="-93" r="7.1" fill="${a}"/>
        <circle cx="42" cy="-93" r="3.3" fill="#d9b05e" stroke="#725129" stroke-width=".9"/>
        <circle cx="40.8" cy="-94.2" r=".95" fill="#fff" opacity=".55"/>

        <!-- 머리 양옆 황동 귀판 -->
        <rect x="-46.5" y="-152" width="10" height="25" rx="5" fill="#d7ae60" stroke="#77562c" stroke-width="1.5"/>
        <rect x="36.5" y="-152" width="10" height="25" rx="5" fill="#d7ae60" stroke="#77562c" stroke-width="1.5"/>
        <path d="M-43 -147 V-135 M40 -147 V-135" fill="none" stroke="#fff0c9" stroke-opacity=".45" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="-41.5" cy="-140.5" r="2" fill="#8d6a37"/><circle cx="41.5" cy="-140.5" r="2" fill="#8d6a37"/>

        <!-- 둥근 사각 양철 머리 -->
        <rect x="-42" y="-164" width="84" height="50" rx="16" fill="${a}" stroke="#13232d" stroke-width="1.8"/>
        <path d="M-29 -159 C-13 -165 13 -165 29 -159" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="4" stroke-linecap="round"/>
        <path d="M24 -163 C35 -158 40 -150 40 -140 L40 -123 C40 -118 35 -116 30 -116 C35 -124 35 -136 33 -145 C31 -153 28 -159 24 -163 Z" fill="#03111a" opacity=".24"/>
        <path d="M-34 -124 C-34 -119 -30 -116 -25 -116" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2.2" stroke-linecap="round"/>

        <!-- 얼굴 패널 -->
        <rect x="-33" y="-156" width="66" height="33" rx="11" fill="#223541" stroke="#11212b" stroke-width="1.7"/>
        <path d="M-28 -152.5 H28" fill="none" stroke="#8aa2ac" stroke-opacity=".32" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="-29" cy="-126" r="1.5" fill="#8ea5ae" opacity=".8"/><circle cx="29" cy="-126" r="1.5" fill="#8ea5ae" opacity=".8"/>

        <!-- 빛나는 황동 눈 -->
        <g>
          <circle cx="-16" cy="-142" r="12" fill="#f7d372" opacity=".12"/>
          <circle cx="-16" cy="-142" r="10.8" fill="#d9b05e" stroke="#6d4d27" stroke-width="1.3"/>
          <circle cx="-16" cy="-142" r="8.2" fill="#fff3cf"/>
          <circle cx="-16" cy="-142" r="5.7" fill="#e9b650"/>
          <circle cx="-16" cy="-142" r="3.6" fill="#172730"/>
          <circle cx="-18.1" cy="-144.3" r="2.2" fill="#fff"/>
          <circle cx="-13.3" cy="-139.1" r=".9" fill="#fff" opacity=".8"/>
          <path d="M-24.6 -145.2 C-22.4 -150.9 -16 -152.7 -11.5 -149.8" fill="none" stroke="#10202a" stroke-opacity=".7" stroke-width="1.3" stroke-linecap="round"/>
          <circle cx="16" cy="-142" r="12" fill="#f7d372" opacity=".12"/>
          <circle cx="16" cy="-142" r="10.8" fill="#d9b05e" stroke="#6d4d27" stroke-width="1.3"/>
          <circle cx="16" cy="-142" r="8.2" fill="#fff3cf"/>
          <circle cx="16" cy="-142" r="5.7" fill="#e9b650"/>
          <circle cx="16" cy="-142" r="3.6" fill="#172730"/>
          <circle cx="13.9" cy="-144.3" r="2.2" fill="#fff"/>
          <circle cx="18.7" cy="-139.1" r=".9" fill="#fff" opacity=".8"/>
        </g>

        <!-- 스피커 입 그릴 -->
        <rect x="-19" y="-131" width="38" height="7.3" rx="3.6" fill="#10202a" stroke="#465d67" stroke-width=".8"/>
        <path d="M-12 -129.8 V-124.9 M-6 -129.8 V-124.9 M0 -129.8 V-124.9 M6 -129.8 V-124.9 M12 -129.8 V-124.9" fill="none" stroke="#d6af62" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="-28.5" cy="-154" r="1.4" fill="#9bb0b6" opacity=".7"/><circle cx="28.5" cy="-154" r="1.4" fill="#9bb0b6" opacity=".7"/>
        <circle cx="-28.5" cy="-128" r="1.6" fill="#d9b05e"/><circle cx="28.5" cy="-128" r="1.6" fill="#d9b05e"/>
        <path d="M-22 -162 C-11 -165.2 11 -165.2 22 -162" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="2.8" stroke-linecap="round"/>

        <!-- 안테나 받침 -->
        <rect x="-6.5" y="-168" width="13" height="7" rx="2.5" fill="#d6ae60" stroke="#77562c" stroke-width="1.2"/>
        <path d="M-4 -165.5 H4" fill="none" stroke="#fff1c9" stroke-opacity=".45" stroke-width="1.4" stroke-linecap="round"/>`, 57);
    },

    crane(bay, item) {
      const a = esc(item.accent || '#f2e6d0');
      return wrap(bay, 214, 174, `
        <!-- 뒤쪽 날개: 앞날개 뒤로 살짝 보이는 두 번째 종이 면 -->
        <path d="M-27 -51 L-6 -143 L10 -63 Z" fill="${a}"/>
        <path d="M-27 -51 L-6 -143 L-13 -56 Z" fill="#fffaf0" opacity=".22"/>
        <path d="M-13 -56 L-6 -143 L10 -63 Z" fill="#2b2117" opacity=".2"/>
        <path d="M-13 -56 L-6 -143" fill="none" stroke="#fffaf0" stroke-opacity=".48" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M-6 -143 L10 -63" fill="none" stroke="#2b2117" stroke-opacity=".3" stroke-width="1.4" stroke-linecap="round"/>

        <!-- 오른쪽으로 길게 뻗은 접힌 꼬리 -->
        <path d="M26 -48 L98 -109 L43 -32 Z" fill="${a}"/>
        <path d="M26 -48 L98 -109 L34 -39 Z" fill="#fffaf0" opacity=".24"/>
        <path d="M34 -39 L98 -109 L43 -32 Z" fill="#2b2117" opacity=".25"/>
        <path d="M26 -48 L98 -109" fill="none" stroke="#fffaf0" stroke-opacity=".68" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M34 -39 L98 -109" fill="none" stroke="#fffaf0" stroke-opacity=".45" stroke-width="1.35" stroke-linecap="round"/>
        <path d="M43 -32 L98 -109" fill="none" stroke="#2b2117" stroke-opacity=".32" stroke-width="1.4" stroke-linecap="round"/>

        <!-- 왼쪽 위로 길게 솟은 목과 접힌 머리·부리 -->
        <path d="M-32 -44 L-70 -136 L-55 -125 L-14 -29 Z" fill="${a}"/>
        <path d="M-24 -36 L-62 -130 L-55 -125 L-14 -29 Z" fill="#2b2117" opacity=".16"/>
        <path d="M-32 -44 L-70 -136 L-62 -130 L-24 -36 Z" fill="#fffaf0" opacity=".24"/>
        <path d="M-24 -36 L-62 -130" fill="none" stroke="#fffaf0" stroke-opacity=".48" stroke-width="1.35" stroke-linecap="round"/>
        <path d="M-32 -44 L-70 -136" fill="none" stroke="#fffaf0" stroke-opacity=".62" stroke-width="1.55" stroke-linecap="round"/>
        <path d="M-14 -29 L-55 -125" fill="none" stroke="#2b2117" stroke-opacity=".28" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M-70 -136 L-101 -132 L-55 -125 Z" fill="${a}"/>
        <path d="M-62 -130 L-101 -132 L-55 -125 Z" fill="#2b2117" opacity=".17"/>
        <path d="M-70 -136 L-101 -132" fill="none" stroke="#fffaf0" stroke-opacity=".75" stroke-width="1.55" stroke-linecap="round"/>
        <path d="M-62 -130 L-101 -132" fill="none" stroke="#fffaf0" stroke-opacity=".5" stroke-width="1.35" stroke-linecap="round"/>
        <path d="M-55 -125 L-101 -132" fill="none" stroke="#2b2117" stroke-opacity=".32" stroke-width="1.35" stroke-linecap="round"/>

        <!-- 다면체 종이 몸통: 위·아래·옆 면의 밝고 어두운 종이 결 -->
        <path d="M-36 -34 L0 -62 L44 -38 L2 0 Z" fill="${a}"/>
        <path d="M-36 -34 L2 0 L44 -38 Z" fill="#2b2117" opacity=".19"/>
        <path d="M0 -62 L44 -38 L5 -35 Z" fill="#2b2117" opacity=".09"/>
        <path d="M-36 -34 L0 -62 L5 -35 Z" fill="#fffaf0" opacity=".22"/>
        <path d="M-36 -34 L44 -38" fill="none" stroke="#2b2117" stroke-opacity=".34" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M0 -62 L2 0" fill="none" stroke="#fffaf0" stroke-opacity=".34" stroke-width="1.35" stroke-linecap="round"/>
        <path d="M-36 -34 L0 -62" fill="none" stroke="#fffaf0" stroke-opacity=".68" stroke-width="1.55" stroke-linecap="round"/>
        <path d="M44 -38 L2 0" fill="none" stroke="#2b2117" stroke-opacity=".36" stroke-width="1.45" stroke-linecap="round"/>
        <path d="M-2 -50 L24 -46 L6 -37 Z" fill="#fffaf0" opacity=".12"/>

        <!-- 크게 세워 올린 앞날개: 두 개의 반듯한 삼각 면 -->
        <path d="M-7 -58 L29 -170 L43 -45 Z" fill="${a}"/>
        <path d="M-7 -58 L29 -170 L15 -53 Z" fill="#fffaf0" opacity=".26"/>
        <path d="M15 -53 L29 -170 L43 -45 Z" fill="#2b2117" opacity=".2"/>
        <path d="M18 -61 L29 -170 L43 -45 Z" fill="#2b2117" opacity=".06"/>
        <path d="M15 -53 L29 -170" fill="none" stroke="#fffaf0" stroke-opacity=".65" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M-7 -58 L29 -170" fill="none" stroke="#fffaf0" stroke-opacity=".78" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M29 -170 L43 -45" fill="none" stroke="#2b2117" stroke-opacity=".38" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M15 -53 L43 -45" fill="none" stroke="#2b2117" stroke-opacity=".25" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M22 -147 L29 -170 L32 -145 Z" fill="#fffaf0" opacity=".28"/>
        <path d="M21 -112 L27 -101" fill="none" stroke="#fffaf0" stroke-opacity=".25" stroke-width="1.2" stroke-linecap="round"/>`, 68);
    },

    paperboat(bay, item) {
      const a = esc(item.accent || '#f5ede0');
      return wrap(bay, 222, 156, `
        <!-- 배 안쪽: 뒤쪽 건웨일 아치가 보이는 살짝 위에서 내려다본 투시 -->
        <path d="M-105 -66 Q-82 -84 -50 -77 Q-27 -71 0 -61 Q27 -71 50 -77 Q82 -84 105 -66 L0 -43 Z" fill="#c4b297"/>
        <path d="M-101 -65 Q-78 -75 -50 -68 L0 -55 L50 -68 Q78 -75 101 -65 L0 -43 Z" fill="#a99378" opacity=".38"/>
        <path d="M-104 -67 Q-82 -86 -50 -79 Q-28 -73 -5 -64 M5 -64 Q28 -73 50 -79 Q82 -86 104 -67" fill="none" stroke="#fff8e9" stroke-opacity=".62" stroke-width="2" stroke-linecap="round"/>
        <path d="M-91 -66 Q-68 -66 -42 -57 M42 -57 Q68 -66 91 -66" fill="none" stroke="#88745c" stroke-opacity=".3" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M-67 -58 L-47 -48 M67 -58 L47 -48" stroke="#f8eedc" stroke-opacity=".3" stroke-width="1" stroke-linecap="round"/>

        <!-- 중앙 삼각 돛: 좌측 밝은 면과 우측 그늘 면, 예리한 중심 접힘선 -->
        <path d="M2 -143 L-60 -47 L2 -42 Z" fill="${a}"/>
        <path d="M2 -143 L2 -42 L60 -47 Z" fill="${a}"/>
        <path d="M2 -143 L2 -42 L60 -47 Z" fill="#6c5740" opacity=".16"/>
        <path d="M2 -143 L-49 -55 L-40 -55 Z" fill="#fff" opacity=".22"/>
        <path d="M4 -142 L29 -77 L38 -77 Z" fill="#5b4530" opacity=".11"/>
        <path d="M2 -143 L2 -42" fill="none" stroke="#8c775e" stroke-opacity=".42" stroke-width="1.1"/>
        <path d="M2 -142 L-58 -47" fill="none" stroke="#fffaf0" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M2 -142 L58 -47" fill="none" stroke="#fffaf0" stroke-opacity=".26" stroke-width="1.25" stroke-linecap="round"/>
        <path d="M-19 -103 L-2 -134" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1" stroke-linecap="round"/>

        <!-- 앞 선체: 양 끝에서 바닥 중앙으로 모이는 4개의 삼각 접기 면 -->
        <path d="M-105 -66 L0 -43 L0 0 Z" fill="${a}"/>
        <path d="M-105 -66 L0 0 L-67 0 Z" fill="${a}"/>
        <path d="M-105 -66 L0 0 L-67 0 Z" fill="#6b5139" opacity=".14"/>
        <path d="M0 -43 L105 -66 L0 0 Z" fill="${a}"/>
        <path d="M0 -43 L105 -66 L0 0 Z" fill="#5d4832" opacity=".08"/>
        <path d="M105 -66 L67 0 L0 0 Z" fill="${a}"/>
        <path d="M105 -66 L67 0 L0 0 Z" fill="#5d4832" opacity=".24"/>
        <!-- 왼쪽 어깨의 밝은 종이 반사광 -->
        <path d="M-100 -63 L-7 -44 L-25 -15 L-75 -29 Z" fill="#fff" opacity=".24"/>
        <path d="M-100 -63 L-29 -46 L-49 -21 Z" fill="#fff" opacity=".17"/>
        <!-- 밑단이 살짝 접혀 올라간 띠와 종이 두께 -->
        <path d="M-67 0 H67 L49 -11 L0 -8 L-49 -11 Z" fill="#6a533d" opacity=".12"/>
        <path d="M-67 0 H67 L49 -11 L0 -8 L-49 -11 Z" fill="none" stroke="#fff" stroke-opacity=".24" stroke-width=".9"/>
        <path d="M-67 0 H67" fill="none" stroke="#fffaf0" stroke-opacity=".58" stroke-width="1.6"/>
        <path d="M-49 -11 L0 -8 L49 -11" fill="none" stroke="#806a51" stroke-opacity=".34" stroke-width="1"/>
        <!-- 날카로운 건웨일과 앞뒤 접기 능선 -->
        <path d="M-105 -66 L0 -43 L105 -66" fill="none" stroke="#fffaf0" stroke-opacity=".78" stroke-width="2.2" stroke-linejoin="miter"/>
        <path d="M-105 -66 L0 0 M105 -66 L0 0" fill="none" stroke="#6f5a43" stroke-opacity=".25" stroke-width="1.05"/>
        <path d="M0 -43 V0" fill="none" stroke="#907b63" stroke-opacity=".5" stroke-width="1.3"/>
        <!-- 종이 섬유와 미세한 결 -->
        <g fill="none" stroke="#786650" stroke-opacity=".17" stroke-width=".85" stroke-linecap="round">
          <path d="M-83 -44 Q-74 -45 -67 -41"/><path d="M-58 -34 Q-49 -36 -40 -32"/>
          <path d="M34 -34 Q43 -36 51 -34"/><path d="M27 -17 Q35 -19 43 -16"/>
          <path d="M-32 -21 Q-24 -23 -16 -19"/><path d="M-25 -88 Q-19 -80 -13 -75"/>
          <path d="M31 -71 Q26 -79 22 -85"/><path d="M-8 -117 Q-4 -110 -1 -105"/>
        </g>
        <!-- 작은 붉은 낙관: 종이배 왼쪽 어깨의 포인트 -->
        <g transform="translate(-55 -28) rotate(-7)">
          <rect x="-5.5" y="-5.5" width="11" height="11" rx="1.4" fill="#b65240" opacity=".86"/>
          <path d="M0 -3.2 V3.2 M-2.8 -1.6 L2.8 1.6 M2.8 -1.6 L-2.8 1.6" fill="none" stroke="#f8e7ce" stroke-opacity=".82" stroke-width="1.05" stroke-linecap="round"/>
        </g>`, 88);
    },

    balloon(bay, item) {
      const a = esc(item.accent || '#d96c54');
      let band = '';
      for (let i = -4; i <= 4; i++) {
        const x = i * 12;
        const y = -123.6 + 4.2 * (1 - (x / 62) ** 2);
        band += `<path d="M${x} ${y.toFixed(1)} l2.6 2.8 l-2.6 2.8 l-2.6 -2.8 Z" fill="${i % 2 ? '#f8e6b9' : '#edc779'}" opacity=".92"/>`;
      }
      let weave = '';
      for (let r = 0; r < 5; r++) {
        const y = -22.1 + r * 4.35;
        for (let c = 0; c < 6; c++) {
          const x = -20.5 + c * 7 + (r % 2 ? 3.5 : 0);
          weave += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="4" height="2.1" rx="1" fill="${r % 2 ? '#e0b57d' : '#67462a'}" opacity="${r % 2 ? '.52' : '.48'}"/>`;
        }
      }
      return wrap(bay, 182, 198, `
        <!-- 바닥 강화 밴드와 바구니(위커) 본체 -->
        <rect x="-19" y="-3" width="38" height="3" rx="1.5" fill="#5c3e25"/>
        <defs>
          <clipPath id="bl-envelope-clip-${bay.id}">
            <path d="M0 -188 C21 -188 44 -179 56 -157 C68 -135 66 -109 52 -88 C42 -74 28 -65 20 -56 H-20 C-28 -65 -42 -74 -52 -88 C-66 -109 -68 -135 -56 -157 C-44 -179 -21 -188 0 -188 Z"/>
          </clipPath>
          <clipPath id="bl-basket-clip-${bay.id}">
            <path d="M-23 -26 H23 L19 -3 Q18 0 15 0 H-15 Q-18 0 -19 -3 Z"/>
          </clipPath>
        </defs>
        <path d="M-23 -26 H23 L19 -3 Q18 0 15 0 H-15 Q-18 0 -19 -3 Z" fill="#92663c"/>
        <g clip-path="url(#bl-basket-clip-${bay.id})">
          <path d="M-25 -27 H25 V1 H-25 Z" fill="#986b3f"/>
          ${weave}
          <g fill="none" stroke="#cfa06a" stroke-opacity=".42" stroke-width="1.1">
            <path d="M-16 -26 V0 M-8 -26 V0 M0 -26 V0 M8 -26 V0 M16 -26 V0"/>
          </g>
          <g fill="none" stroke="#67452a" stroke-opacity=".48" stroke-width="1">
            <path d="M-24 -21.2 H24 M-24 -16.8 H24 M-24 -12.5 H24 M-24 -8.2 H24 M-24 -4 H24"/>
          </g>
          <path d="M15 -26 Q18 -10 22 0 H25 V-26 Z" fill="#2a180d" opacity=".24"/>
          <path d="M-20 -25 Q-18 -12 -13 -2" fill="none" stroke="#f5d39e" stroke-opacity=".28" stroke-width="1.6" stroke-linecap="round"/>
        </g>
        <rect x="-26" y="-32" width="52" height="7" rx="3.5" fill="#bd8b54"/>
        <rect x="-24" y="-31.2" width="48" height="2.2" rx="1.1" fill="#f8dba5" opacity=".55"/>
        <path d="M-24 -25.5 H24" stroke="#5c3c21" stroke-opacity=".5" stroke-width="1.5"/>

        <!-- 로프 4가닥과 매듭 -->
        <g fill="none" stroke="#cfb184" stroke-width="1.7" stroke-linecap="round">
          <path d="M-17 -55 L-22 -32"/><path d="M17 -55 L22 -32"/>
          <path d="M-7 -55 L-10 -32"/><path d="M7 -55 L10 -32"/>
        </g>
        <g fill="#e5cfa7">
          <circle cx="-17" cy="-55" r="2"/><circle cx="17" cy="-55" r="2"/>
          <circle cx="-22" cy="-32" r="2"/><circle cx="22" cy="-32" r="2"/>
          <circle cx="-10" cy="-32" r="1.7"/><circle cx="10" cy="-32" r="1.7"/>
        </g>

        <!-- 버너 프레임: 황동 가로대, 지지대, 작은 불꽃 -->
        <path d="M0 -56 C5 -51 5 -47 0 -43 C-5 -47 -5 -51 0 -56 Z" fill="#f2bd6a" opacity=".9"/>
        <path d="M0 -51 C2.5 -49 2.5 -46 0 -44 C-2.5 -46 -2.5 -49 0 -51 Z" fill="#fff0b7" opacity=".85"/>
        <rect x="-17" y="-42" width="3" height="11" rx="1.2" fill="#9b773f"/>
        <rect x="14" y="-42" width="3" height="11" rx="1.2" fill="#9b773f"/>
        <rect x="-22" y="-45" width="44" height="4.5" rx="2.2" fill="#bd9857"/>
        <path d="M-19 -44.4 H19" stroke="#f7dca0" stroke-opacity=".55" stroke-width="1.1" stroke-linecap="round"/>
        <rect x="-7.5" y="-49" width="15" height="5" rx="2" fill="#94713e"/>
        <path d="M-4 -47.8 H4" stroke="#f6d69a" stroke-opacity=".4" stroke-width="1.1" stroke-linecap="round"/>

        <!-- 풍선 외피: 악센트 바탕 + 크림/블루 고어 + 금빛 띠와 다이아 문양 + 그물 -->
        <g clip-path="url(#bl-envelope-clip-${bay.id})">
          <rect x="-70" y="-192" width="140" height="142" fill="${a}"/>
          <path d="M-5 -194 C-35 -167 -53 -129 -45 -96 C-40 -78 -28 -63 -16 -53 H-4 C-10 -72 -20 -100 -16 -130 C-13 -157 -8 -176 -5 -194 Z" fill="#f5e7cf"/>
          <path d="M5 -194 C35 -167 53 -129 45 -96 C40 -78 28 -63 16 -53 H4 C10 -72 20 -100 16 -130 C13 -157 8 -176 5 -194 Z" fill="#f5e7cf"/>
          <!-- 악센트 고어의 좌우 명암 -->
          <path d="M-70 -192 H-30 C-56 -150 -50 -105 -18 -52 H-70 Z" fill="#35160f" opacity=".12"/>
          <path d="M70 -192 H30 C56 -150 50 -105 18 -52 H70 Z" fill="#1c1518" opacity=".2"/>
          <!-- 중앙 블루 고어 -->
          <path d="M0 -192 C10 -182 16 -154 14 -126 C13 -98 8 -73 5 -53 H-5 C-8 -73 -13 -98 -14 -126 C-16 -154 -10 -182 0 -192 Z" fill="#3f6c87"/>
          <path d="M0 -192 C10 -182 16 -154 14 -126 C13 -98 8 -73 5 -53 H0 Z" fill="#182f3d" opacity=".16"/>
          <path d="M-5 -189 C-10 -156 -16 -126 -12 -95 C-9 -77 -5 -65 -2 -55" fill="none" stroke="#8cb3c4" stroke-opacity=".32" stroke-width="1.2"/>
          <!-- 고어 이음선 -->
          <g fill="none" stroke="#76583b" stroke-opacity=".28" stroke-width="1.1">
            <path d="M-5 -191 C-35 -164 -54 -129 -45 -96 C-40 -78 -27 -63 -16 -54"/>
            <path d="M5 -191 C35 -164 54 -129 45 -96 C40 -78 27 -63 16 -54"/>
            <path d="M-5 -191 C-9 -176 -13 -156 -16 -130 C-20 -100 -10 -72 -4 -54"/>
            <path d="M5 -191 C9 -176 13 -156 16 -130 C20 -100 10 -72 4 -54"/>
          </g>
          <!-- 위쪽 작은 별 장식 -->
          <g fill="#fff5df" opacity=".25">
            <path d="M-52 -164 l1.7 3 3.2 .5 -2.3 2.3 .6 3.2 -3.2 -1.6 -3.1 1.6 .5 -3.2 -2.2 -2.3 3.2 -.5 Z"/>
            <path d="M52 -164 l1.7 3 3.2 .5 -2.3 2.3 .6 3.2 -3.2 -1.6 -3.1 1.6 .5 -3.2 -2.2 -2.3 3.2 -.5 Z"/>
          </g>
          <!-- 등 위도선 금띠와 다이아몬드 문양 -->
          <path d="M-65 -135 Q0 -117 65 -135" fill="none" stroke="#ecc980" stroke-width="2.3"/>
          <path d="M-61 -121 Q0 -104 61 -121" fill="none" stroke="#ecc980" stroke-opacity=".75" stroke-width="1.4"/>
          ${band}
          <!-- 아래쪽 그물망 -->
          <g fill="none" stroke="#f5da9f" stroke-opacity=".34" stroke-width="1.05" stroke-linecap="round">
            <path d="M-52 -96 Q0 -82 52 -96 M-41 -77 Q0 -65 41 -77 M-29 -62 Q0 -54 29 -62"/>
            <path d="M-38 -93 L14 -59 M-22 -89 L28 -62 M-5 -87 L41 -73"/>
            <path d="M38 -93 L-14 -59 M22 -89 L-28 -62 M5 -87 L-41 -73"/>
          </g>
          <!-- 좌측 래커 하이라이트와 오른쪽 그늘 -->
          <path d="M-52 -158 C-44 -174 -28 -182 -10 -185" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="5" stroke-linecap="round"/>
          <path d="M-49 -152 C-41 -166 -28 -175 -14 -179" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M14 -192 C42 -176 56 -151 50 -121 C47 -98 33 -76 14 -54 L70 -54 V-192 Z" fill="#1e1620" opacity=".16"/>
        </g>
        <path d="M0 -188 C21 -188 44 -179 56 -157 C68 -135 66 -109 52 -88 C42 -74 28 -65 20 -56 H-20 C-28 -65 -42 -74 -52 -88 C-66 -109 -68 -135 -56 -157 C-44 -179 -21 -188 0 -188 Z" fill="none" stroke="#fff5df" stroke-opacity=".32" stroke-width="1.5"/>

        <!-- 목 칼라, 꼭대기 황동 캡과 고리 -->
        <rect x="-21" y="-60" width="42" height="7" rx="3" fill="#c39e5c"/>
        <rect x="-18" y="-59" width="36" height="1.8" rx=".9" fill="#f9e0a8" opacity=".55"/>
        <path d="M-12 -60 V-53 M-4 -60 V-53 M4 -60 V-53 M12 -60 V-53" stroke="#795a30" stroke-opacity=".4" stroke-width="1"/>
        <rect x="-12" y="-189" width="24" height="5" rx="2.5" fill="#c39e5c"/>
        <path d="M-8 -187 H8" stroke="#f7dca0" stroke-opacity=".55" stroke-width="1.1" stroke-linecap="round"/>
        <circle cx="0" cy="-192" r="3.6" fill="#a88347" stroke="#725329" stroke-width="1"/>
        <circle cx="-1.1" cy="-193.1" r="1.1" fill="#f4daa0" opacity=".7"/>`, 48);
    },

    shipbottle(bay, item) {
      const a = esc(item.accent || '#4e7a96');
      const glass = 'M-66 -114 H42 C54 -114 61 -108 65 -99 L86 -99 L86 -58 L65 -58 C61 -49 54 -40 41 -40 H-66 C-85 -40 -101 -57 -101 -77 C-101 -97 -85 -114 -66 -114 Z';
      return wrap(bay, 228, 130, `
        <!-- 원목 크래들: 두 개의 홈받침과 2단 베이스 -->
        <path d="M-80 -16 C-81 -29 -75 -40 -64 -41 L-45 -41 C-43 -33 -40 -25 -37 -16 Z" fill="#6c4a31"/>
        <path d="M-76 -19 C-76 -29 -71 -36 -64 -38" fill="none" stroke="#f5d7a2" stroke-opacity=".2" stroke-width="2" stroke-linecap="round"/>
        <path d="M-64 -41 L-45 -41" stroke="#2e1c11" stroke-opacity=".5" stroke-width="2"/>
        <path d="M-10 -16 C-6 -29 0 -39 9 -41 L27 -41 C32 -35 38 -26 46 -16 Z" fill="#593c27"/>
        <path d="M-6 -19 C-2 -29 3 -36 10 -38" fill="none" stroke="#f5d7a2" stroke-opacity=".16" stroke-width="2" stroke-linecap="round"/>
        <path d="M9 -41 L27 -41" stroke="#2e1c11" stroke-opacity=".5" stroke-width="2"/>
        <rect x="-90" y="-22" width="166" height="10" rx="3" fill="#7a5335"/>
        <path d="M-85 -20 H72" stroke="#f7d8a3" stroke-opacity=".28" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M-80 -17 C-52 -18 -30 -15 -4 -17 S45 -18 68 -16" fill="none" stroke="#3d2718" stroke-opacity=".36" stroke-width="1"/>
        <path d="M-92 -12 H77 V-4 Q77 0 73 0 H-88 Q-92 0 -92 -4 Z" fill="#4c3120"/>
        <path d="M-88 -10 H74" stroke="#fff" stroke-opacity=".12" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M-84 -7 C-50 -9 -18 -5 16 -7 S55 -8 70 -7" fill="none" stroke="#25150c" stroke-opacity=".32" stroke-width="1.1"/>
        <g fill="none" stroke="#b4935e" stroke-width="1.6">
          <circle cx="-80" cy="-6.5" r="2.7"/><circle cx="65" cy="-6.5" r="2.7"/>
        </g>
        <rect x="-23" y="-9.2" width="46" height="5.8" rx="1.6" fill="#c29d5b"/>
        <rect x="-21.5" y="-8.1" width="43" height="3.6" rx="1" fill="none" stroke="#6e5129" stroke-opacity=".55" stroke-width=".7"/>
        <path d="M0 -8.6 l2 3 -2 3 -2 -3 Z" fill="#705129"/><circle cx="-13" cy="-5.6" r=".8" fill="#705129"/><circle cx="13" cy="-5.6" r=".8" fill="#705129"/>

        <!-- 유리병 안쪽 배경: 옅은 푸른 유리빛과 사선 반사 -->
        <path d="${glass}" fill="#c7e8ef" fill-opacity=".15"/>
        <defs><clipPath id="sb-glass-clip-${bay.id}"><path d="${glass}"/></clipPath></defs>
        <g clip-path="url(#sb-glass-clip-${bay.id})">
          <rect x="-103" y="-115" width="192" height="80" fill="#a9d9e5" opacity=".16"/>
          <path d="M-83 -116 L-57 -116 L-103 -55 L-103 -83 Z" fill="#fff" opacity=".07"/>
          <path d="M-24 -116 L-12 -116 L-74 -42 L-88 -42 Z" fill="#fff" opacity=".045"/>
          <!-- 병 속의 작은 구름 -->
          <g fill="#fff" opacity=".2">
            <path d="M-65 -101 q4 -5 9 -2 q5 -4 10 1 q5 0 5 3 H-67 Z"/>
            <path d="M14 -104 q3 -4 8 -2 q4 -3 8 1 q4 0 4 3 H13 Z"/>
          </g>

          <!-- 뒤쪽 바다: 먼 물결과 짙은 물결 -->
          <path d="M-108 -57 C-95 -63 -84 -51 -70 -56 C-55 -62 -44 -49 -29 -55 C-14 -62 -3 -49 12 -55 C28 -62 40 -51 56 -56 L74 -56 V-32 H-108 Z" fill="${a}" opacity=".9"/>
          <path d="M-108 -50 C-93 -56 -81 -47 -66 -51 C-52 -56 -40 -46 -26 -51 C-11 -56 1 -47 16 -51 C31 -56 44 -49 59 -52 L74 -52 V-32 H-108 Z" fill="#1c3a4e" opacity=".22"/>
          <g fill="none" stroke="#e5f5f4" stroke-opacity=".42" stroke-width="1.2" stroke-linecap="round">
            <path d="M-84 -57 Q-76 -61 -68 -58 M-42 -55 Q-34 -58 -26 -55 M3 -57 Q11 -61 19 -58 M36 -57 Q42 -60 48 -57"/>
          </g>

          <!-- 범선: 돛대·정박 로프·돛·선체 -->
          <g>
            <path d="M31 -75 L51 -87" stroke="#51321e" stroke-width="1.8" stroke-linecap="round"/>
            <g fill="none" stroke="#ecdcba" stroke-opacity=".5" stroke-width=".72" stroke-linecap="round">
              <path d="M-23 -108 L51 -87 M-1 -111 L-23 -107 M-1 -111 L20 -105 M-1 -111 L-39 -78 M-23 -107 L-32 -74 M-23 -107 L-14 -74 M-1 -111 L-8 -74 M-1 -111 L6 -74 M20 -105 L14 -74 M20 -105 L27 -74"/>
            </g>
            <!-- 돛대와 야드 -->
            <path d="M-23 -73 V-108 M-1 -73 V-111 M20 -73 V-105" stroke="#5b3921" stroke-width="2" stroke-linecap="round"/>
            <path d="M-23 -73 V-108 M-1 -73 V-111 M20 -73 V-105" stroke="#b38554" stroke-opacity=".42" stroke-width=".7"/>
            <g fill="none" stroke="#5b3921" stroke-opacity=".78" stroke-width="1" stroke-linecap="round">
              <path d="M-31 -95 H-13 M-29 -104 H-16 M-10 -95 H9 M-8 -106 H7 M-4 -110 H6 M17 -105 L4 -99"/>
            </g>
            <!-- 볼록하게 바람을 받은 돛: 메인·포어·미즌 -->
            <path d="M-10 -95 Q3 -98 12 -91 Q16 -85 9 -79 Q0 -76 -10 -81 Z" fill="#fff7e7"/>
            <path d="M-8 -106 Q3 -108 10 -103 Q13 -99 8 -96 Q0 -94 -8 -97 Z" fill="#f4e9d3"/>
            <path d="M-4 -110 Q3 -112 7 -109 Q8 -107.5 6 -106.5 H-4 Z" fill="#fff7e7"/>
            <path d="M-31 -96 Q-20 -99 -13 -92 Q-10 -86 -16 -82 Q-26 -79 -32 -85 Z" fill="#f9f0df"/>
            <path d="M-29 -104 Q-21 -106 -16 -101 Q-14 -98 -18 -96 Q-26 -94 -30 -98 Z" fill="#fff8e9"/>
            <path d="M20 -105 L4 -99 L4 -84 Q11 -80 19 -84 Z" fill="#f3e7cf"/>
            <!-- 돛의 그늘과 박음질 선 -->
            <path d="M-2 -94 Q8 -91 10 -86 Q11 -82 7 -80 Q2 -78 -2 -80 Z" fill="#8f7c62" opacity=".13"/>
            <path d="M-28 -92 Q-22 -91 -18 -87 L-18 -83 Q-23 -80 -28 -84 Z" fill="#8f7c62" opacity=".11"/>
            <path d="M7 -104 L6 -87 M-20 -103 L-19 -84" stroke="#bca989" stroke-opacity=".5" stroke-width=".7"/>
            <g fill="none" stroke="#c8b598" stroke-opacity=".55" stroke-width=".65" stroke-linecap="round">
              <path d="M-7 -92 Q2 -89 8 -87 M-7 -86 Q0 -84 5 -83 M-6 -103 Q0 -101 4 -100 M-28 -92 Q-21 -90 -17 -89 M-28 -86 Q-23 -85 -19 -84"/>
            </g>
            <!-- 선체, 골드 스트라이프, 포탄 구멍, 선미루 -->
            <path d="M-40 -74 L-31 -62 C-18 -57 -3 -56 10 -58 L31 -66 L40 -75 L27 -74 L23 -69 H-36 Z" fill="#6d452b"/>
            <path d="M-39 -70 Q-8 -62 32 -70" fill="none" stroke="#e2bc79" stroke-width="1.4"/>
            <path d="M-34 -65 Q-10 -59 14 -63" fill="none" stroke="#3d2616" stroke-opacity=".55" stroke-width="1"/>
            <path d="M-41 -77 H-29 V-72 H-41 Z" fill="#56351f"/>
            <g fill="#f5d99a"><circle cx="-19" cy="-66" r="1.15"/><circle cx="-8" cy="-65.5" r="1.15"/><circle cx="3" cy="-66" r="1.15"/></g>
            <!-- 빨간 페넌트와 마스트 꼭지 -->
            <path d="M-1 -111 L11 -108.5 L-1 -105.5 Z" fill="#c65c48"/>
            <g fill="#d8b374"><circle cx="-23" cy="-108" r="1.1"/><circle cx="-1" cy="-111" r="1.2"/><circle cx="20" cy="-105" r="1.1"/></g>
          </g>

          <!-- 앞쪽 물결: 선체 밑을 받치는 물살과 잔물결 -->
          <path d="M-108 -55 C-95 -61 -82 -50 -68 -54 C-52 -59 -40 -48 -25 -53 C-11 -59 2 -48 17 -53 C31 -58 43 -50 58 -54 L74 -53 V-32 H-108 Z" fill="${a}" opacity=".74"/>
          <g fill="none" stroke="#e8f6f5" stroke-opacity=".55" stroke-width="1.15" stroke-linecap="round">
            <path d="M-84 -54 Q-76 -58 -68 -54 M-29 -53 Q-21 -57 -13 -53 M13 -53 Q21 -57 29 -53 M46 -53 Q52 -56 58 -53"/>
            <path d="M-50 -46 Q-43 -49 -36 -46 M1 -45 Q8 -48 15 -45 M29 -44 Q35 -47 41 -44"/>
          </g>
          <path d="M-101 -48 C-99 -42 -95 -39 -88 -38 H37 C37 -38 37 -40 37 -40 H-82 C-92 -42 -97 -45 -101 -48 Z" fill="#17384a" opacity=".22"/>

          <!-- 유리 반사: 상단의 긴 광택, 좌측 원호, 숄더의 반짝임 -->
          <path d="M-85 -112 Q-56 -116 -28 -111" fill="none" stroke="#fff" stroke-opacity=".56" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M-85 -106 Q-62 -109 -43 -106" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M-91 -100 C-97 -88 -95 -66 -86 -54" fill="none" stroke="#d1eff7" stroke-opacity=".48" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M40 -110 Q54 -108 60 -99" fill="none" stroke="#fff" stroke-opacity=".46" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M-80 -44 Q-68 -41 -56 -41" fill="none" stroke="#8fc7d9" stroke-opacity=".45" stroke-width="1.4" stroke-linecap="round"/>
          <circle cx="-62" cy="-101" r="1.4" fill="#fff" opacity=".42"/>
        </g>

        <!-- 유리 두께 테두리, 병목 입구, 코르크, 고정 밧줄 -->
        <path d="${glass}" fill="none" stroke="#e6f4f4" stroke-opacity=".76" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M-84 -103 C-94 -92 -94 -66 -84 -52" fill="none" stroke="#fff" stroke-opacity=".23" stroke-width="1.1" stroke-linecap="round"/>
        <rect x="78" y="-96" width="4" height="34" rx="2" fill="#c8ad82"/>
        <path d="M80 -95 V-63" stroke="#f4dfb9" stroke-opacity=".45" stroke-width="1"/>
        <rect x="81.5" y="-102" width="11" height="45" rx="4" fill="#d7eff3" fill-opacity=".3" stroke="#f3f7ef" stroke-opacity=".76" stroke-width="2.2"/>
        <path d="M84 -99 V-60" stroke="#fff" stroke-opacity=".4" stroke-width="1.2" stroke-linecap="round"/>
        <rect x="88" y="-93" width="20.5" height="32.5" rx="4" fill="#b78c5c" stroke="#765532" stroke-width="1.3"/>
        <rect x="100.5" y="-91.5" width="6.5" height="29.5" rx="3" fill="#3d2615" opacity=".23"/>
        <path d="M91 -90 H95" stroke="#f3d9ab" stroke-opacity=".55" stroke-width="1.2" stroke-linecap="round"/>
        <g fill="#7f5f3f" opacity=".6">
          <circle cx="94" cy="-85" r=".8"/><circle cx="97" cy="-75" r=".7"/><circle cx="92.5" cy="-68" r=".65"/><circle cx="98" cy="-88" r=".5"/>
        </g>`, 92);
    },

    catpot(bay, item) {
      const a = esc(item.accent || '#5d8a69');
      const body = 'M-53 -99 Q0 -83 53 -99 C52 -70 46 -35 38 -13 Q34 0 18 0 H-18 Q-34 0 -38 -13 C-46 -35 -52 -70 -53 -99 Z';
      return wrap(bay, 180, 190, `
        <!-- 화분 입구에서 자라난 잎 장식: 겹겹의 잎과 잎맥, 밝고 어두운 면 -->
        <g>
          <path d="M-10 -109 C-35 -116 -50 -131 -54 -152 C-34 -146 -18 -128 -8 -110 Z" fill="#315d4b"/>
          <path d="M-11 -113 C-24 -126 -39 -141 -49 -149" fill="none" stroke="#8fb69d" stroke-opacity=".5" stroke-width="1.1" stroke-linecap="round"/>
          <path d="M10 -109 C35 -116 50 -132 53 -153 C33 -147 17 -128 8 -110 Z" fill="#3b6c58"/>
          <path d="M12 -113 C25 -127 38 -142 48 -150" fill="none" stroke="#8fb69d" stroke-opacity=".44" stroke-width="1.1" stroke-linecap="round"/>
          <path d="M-7 -108 C-23 -128 -27 -151 -18 -173 C-4 -157 4 -135 0 -111 Z" fill="#5b8d70"/>
          <path d="M-18 -173 C-27 -151 -23 -128 -7 -108 C-14 -132 -19 -151 -18 -173 Z" fill="#173729" opacity=".13"/>
          <path d="M-18 -173 C-8 -158 -1 -139 0 -111 C-5 -135 -11 -155 -18 -173 Z" fill="#fff" opacity=".1"/>
          <path d="M-16 -168 C-12 -148 -7 -128 -2 -114" fill="none" stroke="#d4e5cc" stroke-opacity=".44" stroke-width="1.1" stroke-linecap="round"/>
          <path d="M7 -108 C23 -127 27 -151 20 -172 C6 -156 -4 -135 0 -111 Z" fill="${a}"/>
          <path d="M20 -172 C27 -151 23 -127 7 -108 C11 -133 13 -154 20 -172 Z" fill="#153221" opacity=".16"/>
          <path d="M17 -168 C12 -147 7 -128 2 -114" fill="none" stroke="#d4e5cc" stroke-opacity=".42" stroke-width="1.1" stroke-linecap="round"/>
          <path d="M0 -108 C-14 -130 -13 -157 2 -183 C17 -158 14 -130 0 -108 Z" fill="#7ca98a"/>
          <path d="M2 -183 C17 -158 14 -130 0 -108 Z" fill="#173528" opacity=".14"/>
          <path d="M1 -180 C-9 -156 -9 -131 0 -110" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1.25" stroke-linecap="round"/>
          <path d="M1 -176 C-2 -153 -2 -131 0 -111" fill="none" stroke="#e1eedb" stroke-opacity=".5" stroke-width="1.15" stroke-linecap="round"/>
          <path d="M-5 -108 C-20 -107 -35 -114 -45 -124 C-29 -125 -14 -119 -3 -109 Z" fill="#477a62"/>
          <path d="M-8 -110 C-20 -113 -32 -118 -41 -122" fill="none" stroke="#b8d2bd" stroke-opacity=".35" stroke-width="1" stroke-linecap="round"/>
          <path d="M5 -108 C20 -107 35 -114 45 -124 C29 -125 14 -119 3 -109 Z" fill="#4c8167"/>
          <path d="M8 -110 C20 -113 32 -118 41 -122" fill="none" stroke="#b8d2bd" stroke-opacity=".35" stroke-width="1" stroke-linecap="round"/>
          <path d="M0 -107 C-9 -118 -6 -132 2 -142 C10 -130 8 -117 0 -107 Z" fill="#91b897"/>
          <path d="M2 -142 C10 -130 8 -117 0 -107 Z" fill="#1b3a2a" opacity=".14"/>
          <path d="M1 -138 C0 -127 -1 -118 0 -111" fill="none" stroke="#e4efd8" stroke-opacity=".5" stroke-width="1" stroke-linecap="round"/>
        </g>

        <!-- 고양이 귀: 바깥 세라믹과 분홍 안쪽 귀 -->
        <path d="M-48 -109 Q-52 -128 -44 -144 Q-32 -139 -22 -112 Z" fill="#f8f1e4"/>
        <path d="M-44 -115 Q-47 -129 -42 -137 Q-34 -130 -29 -115 Z" fill="#e2a79d"/>
        <path d="M-45 -119 Q-46 -128 -42 -133" fill="none" stroke="#f9d5cd" stroke-opacity=".55" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M48 -109 Q52 -128 44 -144 Q32 -139 22 -112 Z" fill="#f3eadc"/>
        <path d="M44 -115 Q47 -129 42 -137 Q34 -130 29 -115 Z" fill="#dba097"/>
        <path d="M47 -114 Q51 -128 44 -142" fill="none" stroke="#b7a38b" stroke-opacity=".28" stroke-width="1" stroke-linecap="round"/>

        <!-- 화분 입구: 흙, 조약돌, 도톰한 앞쪽 림 -->
        <ellipse cx="0" cy="-111" rx="55" ry="9" fill="#d9cbb5"/>
        <ellipse cx="0" cy="-112.5" rx="46" ry="5.8" fill="#3c3028"/>
        <ellipse cx="0" cy="-111.5" rx="41.5" ry="3.7" fill="#594331"/>
        <g fill="#82694e" opacity=".8">
          <ellipse cx="-22" cy="-111.2" rx="2.2" ry="1.1"/><ellipse cx="-9" cy="-110.6" rx="1.5" ry=".8"/>
          <ellipse cx="13" cy="-111" rx="1.8" ry=".9"/><ellipse cx="27" cy="-112" rx="1.4" ry=".7"/>
        </g>
        <g fill="#7fa487" opacity=".5"><circle cx="-32" cy="-112" r="1.2"/><circle cx="4" cy="-110.2" r=".9"/><circle cx="35" cy="-112.4" r="1"/></g>
        <path d="M-55 -111 C-38 -99 38 -99 55 -111 L53 -100 C38 -88 -38 -88 -53 -100 Z" fill="#f7efe1"/>
        <path d="M15 -105 C29 -105 43 -107 55 -111 L53 -100 C43 -94 30 -91 15 -89 Z" fill="#79634f" opacity=".14"/>
        <path d="M-48 -107 C-34 -100 34 -100 48 -107" fill="none" stroke="#fff" stroke-opacity=".62" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M-50 -102 C-34 -91 34 -91 50 -102" fill="none" stroke="${a}" stroke-opacity=".62" stroke-width="2.1" stroke-linecap="round"/>

        <!-- 고양이 화분 몸통: 클리핑한 오른쪽 그늘, 바닥 그늘, 세라믹 유약 하이라이트 -->
        <defs><clipPath id="cp-body-clip-${bay.id}"><path d="${body}"/></clipPath></defs>
        <path d="${body}" fill="#f7efe1"/>
        <g clip-path="url(#cp-body-clip-${bay.id})">
          <path d="M18 -96 C35 -95 48 -99 58 -103 V4 H12 C23 -24 26 -58 18 -96 Z" fill="#7e6853" opacity=".18"/>
          <ellipse cx="0" cy="-8" rx="46" ry="8" fill="#5c4532" opacity=".17"/>
          <path d="M-43 -92 C-43 -68 -39 -43 -30 -23" fill="none" stroke="#fff" stroke-opacity=".62" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M-34 -86 C-34 -79 -33 -71 -32 -65" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>
        </g>
        <!-- 림 바로 아래 손그림 악센트 띠 -->
        <path d="M-48 -86 Q0 -75 48 -86" fill="none" stroke="${a}" stroke-opacity=".82" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M-45 -81 Q0 -70 45 -81" fill="none" stroke="${a}" stroke-opacity=".32" stroke-width="1.15" stroke-linecap="round"/>

        <!-- 얼굴: 반짝이는 눈, 작은 코, w 입, 볼터치, 수염 -->
        <ellipse cx="-18" cy="-66" rx="4.1" ry="5" fill="#30231c"/><ellipse cx="18" cy="-66" rx="4.1" ry="5" fill="#30231c"/>
        <circle cx="-19.4" cy="-67.8" r="1.45" fill="#fff"/><circle cx="16.6" cy="-67.8" r="1.45" fill="#fff"/>
        <circle cx="-16.9" cy="-64.4" r=".65" fill="#fff" opacity=".7"/><circle cx="19.1" cy="-64.4" r=".65" fill="#fff" opacity=".7"/>
        <ellipse cx="-30.5" cy="-58.5" rx="6.4" ry="4" fill="#e69a91" opacity=".38"/><ellipse cx="30.5" cy="-58.5" rx="6.4" ry="4" fill="#e69a91" opacity=".38"/>
        <path d="M-3.2 -57.5 Q0 -59.8 3.2 -57.5 Q1.6 -54.1 0 -53.7 Q-1.6 -54.1 -3.2 -57.5 Z" fill="#d48279"/>
        <path d="M-1.2 -57.1 Q0 -58.1 1.2 -57.1" fill="none" stroke="#f8c6bd" stroke-opacity=".6" stroke-width=".7" stroke-linecap="round"/>
        <path d="M0 -53.7 V-50.5 M0 -50.5 Q-5 -45.8 -10 -50.3 M0 -50.5 Q5 -45.8 10 -50.3" fill="none" stroke="#3b2a21" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <g fill="none" stroke="#766250" stroke-opacity=".58" stroke-width="1.45" stroke-linecap="round">
          <path d="M-37 -61 L-52 -64 M-37 -56 L-53 -56 M-37 -51 L-51 -47"/>
          <path d="M37 -61 L52 -64 M37 -56 L53 -56 M37 -51 L51 -47"/>
        </g>
        <!-- 배에 그려 넣은 작은 손그림 새싹 -->
        <path d="M0 -14 C2 -21 2 -28 0 -35" fill="none" stroke="#7fa18c" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M0 -23 C-8 -26 -11 -31 -11 -36 C-4 -34 -1 -28 0 -23 Z" fill="${a}" opacity=".68"/>
        <path d="M0 -23 C8 -26 11 -31 11 -36 C4 -34 1 -28 0 -23 Z" fill="${a}" opacity=".5"/>
        <circle cx="0" cy="-36.8" r="2.1" fill="#d6a95b" opacity=".82"/>

        <!-- 앞발 두 개: 바닥에 딱 붙은 도자기 발과 발가락 선 -->
        <ellipse cx="-22" cy="-6.2" rx="10.5" ry="6.2" fill="#fbf4e7" stroke="#e2d3bd" stroke-width=".8"/>
        <ellipse cx="22" cy="-6.2" rx="10.5" ry="6.2" fill="#f4ecde" stroke="#dfcfb8" stroke-width=".8"/>
        <path d="M-26 -7.6 V-2.8 M-20 -7.6 V-2.8 M20 -7.6 V-2.8 M26 -7.6 V-2.8" fill="none" stroke="#a58f78" stroke-opacity=".74" stroke-width="1.15" stroke-linecap="round"/>
        <path d="M-29 -9 Q-24 -11.2 -18 -9.3 M15 -9.3 Q22 -11.2 29 -9" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.2" stroke-linecap="round"/>`, 56);
    },

    musicbox(bay, item) {
      const a = esc(item.accent || '#7c5338');
      const fan = (bx, by, sx, sy, s = 11) => `<g transform="translate(${bx} ${by}) scale(${sx} ${sy})">
        <path d="M0 0 H${s} V${s} Z" fill="#c39d59"/>
        <path d="M0 0 L${s - 3.6} ${s - 3.6}" fill="none" stroke="#6b4e28" stroke-opacity=".55" stroke-width=".8"/>
        <path d="M${(s * .52).toFixed(1)} 0 Q${(s * .28).toFixed(1)} ${(s * .28).toFixed(1)} 0 ${(s * .52).toFixed(1)} Z" fill="#e5c581" opacity=".65"/>
        <circle cx="${(s * .38).toFixed(1)}" cy="${(s * .38).toFixed(1)}" r=".9" fill="#6c4f29" opacity=".6"/>
      </g>`;
      let pins = '';
      for (let i = 0; i < 8; i++) {
        const x = -30 + i * 3.3;
        pins += `<circle cx="${x.toFixed(1)}" cy="${(-89 + (i % 2) * 2.8).toFixed(1)}" r="1" fill="#73522a"/>`;
        pins += `<circle cx="${(x + 1.6).toFixed(1)}" cy="${(-84 + (i % 2) * 2.2).toFixed(1)}" r=".95" fill="#73522a"/>`;
      }
      let tines = '';
      for (let i = 0; i < 13; i++) {
        const x = 3.4 + i * 3.15;
        const bottom = -79.2 + ((i === 2 || i === 5 || i === 8 || i === 11) ? 1 : 0) + (i % 3 === 0 ? -.4 : 0);
        tines += `<path d="M${x.toFixed(1)} -88.2 V${bottom.toFixed(1)}"/>`;
      }
      const open = 'M-77 -70 H63 L52 -97 H-66 Z';
      const floor = 'M-75 -71.8 H61 L50.8 -95.2 H-64.8 Z';
      return wrap(bay, 216, 194, `
        <g transform="translate(-14 0)">
          <defs>
            <clipPath id="mb-velvet-clip-${bay.id}"><path d="M-64 -111 H50 L39 -181 H-73 Z"/></clipPath>
            <clipPath id="mb-open-clip-${bay.id}"><path d="${floor}"/></clipPath>
            <clipPath id="mb-front-clip-${bay.id}"><rect x="-86" y="-66" width="158" height="56" rx="5"/></clipPath>
          </defs>

          <!-- 열린 원목 뚜껑: 바깥 나무 테두리, 안쪽 벨벳, 황동 팬 코너 인레이 -->
          <path d="M-74 -104 H60 L48 -190 L-82 -190 Z" fill="${a}"/>
          <path d="M28 -104 H60 L48 -190 H18 Z" fill="#1f1109" opacity=".2"/>
          <g fill="none" stroke="#27160c" stroke-opacity=".24" stroke-width="1" stroke-linecap="round">
            <path d="M-78 -185 C-56 -187 -35 -184 -14 -186 S16 -187 44 -185"/>
            <path d="M-77 -112 C-43 -114 -9 -111 26 -113 S47 -113 56 -112"/>
          </g>
          <path d="M-80 -188 L-72 -106" fill="none" stroke="#ffe6bc" stroke-opacity=".28" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M-80 -188 H47" fill="none" stroke="#ffe6bc" stroke-opacity=".24" stroke-width="1.2" stroke-linecap="round"/>
          <path d="M-64 -111 H50 L39 -181 H-73 Z" fill="#5b2a33"/>
          <g clip-path="url(#mb-velvet-clip-${bay.id})">
            <!-- 퀼팅 벨벳 다이아 패턴 -->
            <g fill="none" stroke="#dfb09e" stroke-opacity=".1" stroke-width=".8">
              <path d="M-84 -164 L-48 -190 M-84 -143 L-36 -190 M-85 -121 L-22 -190 M-43 -110 L23 -190 M-22 -110 L45 -190 M0 -110 L55 -171 M23 -110 L59 -147"/>
              <path d="M-79 -189 L51 -110 M-57 -189 L53 -120 M-35 -189 L53 -132 M-13 -189 L53 -144 M9 -189 L53 -157 M31 -189 L53 -170"/>
            </g>
            <path d="M-73 -181 L-52 -181 C-30 -166 -9 -135 -4 -111 H-64 Z" fill="#fff" opacity=".055"/>
            <path d="M39 -181 L50 -111 H37 C33 -140 14 -168 -12 -181 Z" fill="#130b11" opacity=".25"/>
            <path d="M-62 -113 H48" fill="none" stroke="#e0b09d" stroke-opacity=".15" stroke-width="1.2"/>
          </g>
          <path d="M-64 -111 H50 L39 -181 H-73 Z" fill="none" stroke="#c7a05d" stroke-width="2.1"/>
          <path d="M-60.5 -114 H46 L36 -178 H-69.2 Z" fill="none" stroke="#efd394" stroke-opacity=".32" stroke-width=".8"/>
          ${fan(-64, -111, 1, -1, 12)}
          ${fan(50, -111, -1, -1, 12)}
          ${fan(39, -181, -1, 1, 12)}
          ${fan(-73, -181, 1, 1, 12)}
          <!-- 벨벳 중앙의 작은 꽃 인레이 메달리온 -->
          <g transform="translate(-14 -154)">
            <ellipse rx="12" ry="15" fill="#4b2029" stroke="#c7a05d" stroke-width="1.6"/>
            <ellipse rx="9.2" ry="12" fill="none" stroke="#f0d292" stroke-opacity=".32" stroke-width=".8"/>
            <g fill="#c7a05d">
              <circle cx="0" cy="-5.2" r="2.1"/><circle cx="4.9" cy="-1.6" r="2.1"/><circle cx="3" cy="4.2" r="2.1"/><circle cx="-3" cy="4.2" r="2.1"/><circle cx="-4.9" cy="-1.6" r="2.1"/>
            </g>
            <circle r="2.1" fill="#7c3031"/>
            <circle cx="-.7" cy="-.7" r=".65" fill="#f2d595" opacity=".7"/>
            <path d="M-9 10 Q-13 7 -11 3 M9 10 Q13 7 11 3" fill="none" stroke="#c7a05d" stroke-opacity=".55" stroke-width="1" stroke-linecap="round"/>
          </g>
          <!-- 리본 스테이 -->
          <path d="M36 -160 C43 -136 48 -116 51 -100" fill="none" stroke="#6d512d" stroke-opacity=".35" stroke-width="5.4" stroke-linecap="round"/>
          <path d="M36 -160 C43 -136 48 -116 51 -100" fill="none" stroke="#d5b587" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M36.5 -159 C42.7 -136 47.2 -116 50.1 -101" fill="none" stroke="#f6e1bd" stroke-opacity=".55" stroke-width="1.1" stroke-linecap="round"/>

          <!-- 오른쪽 옆판(사선 투시), 목리는 세로 방향 -->
          <path d="M72 -66 L59 -104 L59 -48 L72 -10 Z" fill="${a}"/>
          <path d="M72 -66 L59 -104 L59 -48 L72 -10 Z" fill="#24140c" opacity=".36"/>
          <g fill="none" stroke="#f2d09a" stroke-opacity=".2" stroke-width="1" stroke-linecap="round">
            <path d="M70 -62 L61 -94 M70 -52 L61 -78 M69 -40 L61 -62 M69 -24 L61 -50"/>
          </g>
          <path d="M72 -66 L59 -104" fill="none" stroke="#f8dba6" stroke-opacity=".38" stroke-width="1.5" stroke-linecap="round"/>

          <!-- 상판 나무 프레임과 열린 내부 -->
          <path d="M-86 -66 H72 L59 -104 H-75 Z" fill="${a}"/>
          <path d="M-86 -66 H-30 L-36 -104 H-75 Z" fill="#fff" opacity=".08"/>
          <path d="M36 -66 H72 L59 -104 H22 Z" fill="#2b170c" opacity=".15"/>
          <g fill="none" stroke="#2d1b0e" stroke-opacity=".22" stroke-width="1" stroke-linecap="round">
            <path d="M-80 -69 C-55 -72 -30 -68 -8 -70 S31 -72 68 -69"/>
            <path d="M-73 -101 C-46 -104 -22 -100 2 -102 S38 -103 56 -100"/>
          </g>
          <path d="M-86 -66 H72 L59 -104 H-75 Z" fill="none" stroke="#e2bd86" stroke-opacity=".35" stroke-width="1.2"/>
          <path d="M-84 -67.5 H70" fill="none" stroke="#ffe4b2" stroke-opacity=".36" stroke-width="1.4" stroke-linecap="round"/>

          <path d="${open}" fill="#211511"/>
          <path d="${floor}" fill="#532832"/>
          <g clip-path="url(#mb-open-clip-${bay.id})">
            <path d="M-66 -97 H52 L51 -92.5 H-65.5 Z" fill="#2c151d" opacity=".7"/>
            <path d="M-75 -72 L-64.8 -95 L-60 -94.6 L-71.5 -72 Z" fill="#fff" opacity=".07"/>
            <path d="M61 -72 L50.8 -95.2 L46 -95 L56.8 -72 Z" fill="#120a0d" opacity=".22"/>
            <!-- 황동 베드플레이트, 기어, 핀 실린더, 강철 빗 -->
            <rect x="-47" y="-93" width="94" height="18.8" rx="3" fill="#b38e4e" stroke="#6c4d27" stroke-width="1.1"/>
            <rect x="-45" y="-92.2" width="90" height="2" rx="1" fill="#f3d18b" opacity=".42"/>
            <rect x="-45" y="-76" width="90" height="1.8" rx=".9" fill="#5a3f20" opacity=".35"/>
            <circle cx="-42.2" cy="-84.8" r="4.3" fill="#d1ac60" stroke="#6e4f27" stroke-width=".9"/>
            <circle cx="-42.2" cy="-84.8" r="1.6" fill="#7b5a2e"/>
            <path d="M-42.2 -89.1 V-88 M-42.2 -81.6 V-80.5 M-46.5 -84.8 H-45.4 M-39 -84.8 H-37.9" fill="none" stroke="#6e4f27" stroke-width="1.2"/>
            <rect x="-36" y="-92" width="34" height="13" rx="6" fill="#cca755" stroke="#725329" stroke-width="1.05"/>
            <rect x="-34" y="-91" width="29" height="2.2" rx="1.1" fill="#f7d893" opacity=".52"/>
            <ellipse cx="-35.5" cy="-85.5" rx="3" ry="6.5" fill="#a17e41" stroke="#6d4d27" stroke-width=".8"/>
            <ellipse cx="-35.5" cy="-85.5" rx="1.2" ry="3" fill="#6f5029" opacity=".6"/>
            ${pins}
            <!-- 빗: 베이스 바와 가지런한 강철 이 -->
            <rect x="1" y="-92.5" width="44" height="4.5" rx="1.4" fill="#d9dde1" stroke="#635b50" stroke-width=".8"/>
            <path d="M2.5 -92.1 H43" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".8"/>
            <g fill="none" stroke="#cbd2d9" stroke-width="1.15" stroke-linecap="round">${tines}</g>
            <g fill="#70522b">
              <circle cx="4.2" cy="-90.2" r="1.2"/><circle cx="41.2" cy="-90.2" r="1.2"/>
              <circle cx="-44.2" cy="-76.6" r="1.1"/><circle cx="44.2" cy="-76.6" r="1.1"/>
            </g>
            <!-- 유리 덮개의 옅은 반사 -->
            <path d="${floor}" fill="#b8dbe4" opacity=".07"/>
            <path d="M-72 -93 L-56 -93 L-72 -72 L-78 -72 Z" fill="#fff" opacity=".1"/>
            <path d="M10 -95 L18 -95 L-18 -72 L-28 -72 Z" fill="#fff" opacity=".05"/>
            <path d="M-60 -84 H54" fill="none" stroke="#fff" stroke-opacity=".17" stroke-width="1.2"/>
          </g>
          <path d="${open}" fill="none" stroke="#c8a160" stroke-opacity=".9" stroke-width="1.5"/>
          <path d="M-76 -70.6 H62" fill="none" stroke="#ffe2ad" stroke-opacity=".45" stroke-width="1" stroke-linecap="round"/>

          <!-- 경첩과 리본을 고정한 황동 택 -->
          <g fill="#c7a25d" stroke="#6b4e27" stroke-width=".9">
            <rect x="-55" y="-105" width="19" height="7" rx="2.2"/>
            <rect x="24" y="-105" width="19" height="7" rx="2.2"/>
          </g>
          <path d="M-52 -104.4 H-39 M27 -104.4 H40" fill="none" stroke="#f8dea2" stroke-opacity=".5" stroke-width="1" stroke-linecap="round"/>
          <g fill="#6e4f29">
            <circle cx="-50" cy="-100.8" r="1"/><circle cx="-41" cy="-100.8" r="1"/>
            <circle cx="29" cy="-100.8" r="1"/><circle cx="38" cy="-100.8" r="1"/>
          </g>
          <circle cx="51" cy="-100" r="2" fill="#c7a25d" stroke="#6b4e27" stroke-width=".7"/>

          <!-- 바닥 굽: 나무 발 + 황동 앞코 (앞판 뒤에 놓여 자연스럽게 물린다) -->
          <g>
            <path d="M-75 -12 Q-81 -7 -78 0 H-53 Q-49 -6 -54 -12 Z" fill="#5b3b25"/>
            <path d="M-78 0 Q-79 -4 -74 -5 H-55 Q-50 -4 -51 0 Z" fill="#b8935b"/>
            <path d="M-72 -9 Q-66 -11 -60 -9" fill="none" stroke="#f1d4a2" stroke-opacity=".25" stroke-width="1.1" stroke-linecap="round"/>
            <path d="M39 -12 Q33 -7 36 0 H61 Q65 -6 60 -12 Z" fill="#4c301d"/>
            <path d="M36 0 Q35 -4 40 -5 H59 Q64 -4 63 0 Z" fill="#aa8752"/>
            <path d="M42 -9 Q48 -11 54 -9" fill="none" stroke="#f1d4a2" stroke-opacity=".2" stroke-width="1.1" stroke-linecap="round"/>
            <circle cx="-66" cy="-6.5" r="1.2" fill="#d0ad70"/><circle cx="48" cy="-6.5" r="1.2" fill="#c09b5c"/>
          </g>

          <!-- 앞판: 원목 결, 베벨, 얇은 인셋 프레임 -->
          <rect x="-86" y="-66" width="158" height="56" rx="5" fill="${a}"/>
          <g clip-path="url(#mb-front-clip-${bay.id})">
            <path d="M-86 -66 H72 V-56 Q0 -60 -86 -56 Z" fill="#fff" opacity=".1"/>
            <path d="M52 -66 H72 V-10 H48 C58 -30 58 -48 52 -66 Z" fill="#1b0f09" opacity=".18"/>
            <path d="M-86 -22 H72 V-10 H-86 Z" fill="#150c08" opacity=".26"/>
            <g fill="none" stroke-linecap="round">
              <path d="M-77 -55 C-50 -58 -25 -52 3 -55 S41 -56 64 -54" stroke="#2b190d" stroke-opacity=".24" stroke-width="1"/>
              <path d="M-80 -42 C-52 -38 -24 -45 1 -42 S40 -38 62 -41" stroke="#2b190d" stroke-opacity=".24" stroke-width="1"/>
              <path d="M-78 -28 C-46 -25 -15 -31 12 -27 S44 -26 62 -28" stroke="#2b190d" stroke-opacity=".22" stroke-width="1"/>
              <path d="M-73 -50 C-45 -53 -22 -47 5 -50 S39 -51 57 -50" stroke="#fff0d2" stroke-opacity=".16" stroke-width="1"/>
              <path d="M-74 -35 C-50 -32 -24 -38 -2 -35 S32 -32 52 -34" stroke="#fff0d2" stroke-opacity=".15" stroke-width="1"/>
              <ellipse cx="38" cy="-44" rx="7.5" ry="3" stroke="#321d10" stroke-opacity=".22" stroke-width="1"/>
              <ellipse cx="39" cy="-44" rx="2.2" ry="1" stroke="#321d10" stroke-opacity=".26" stroke-width=".9"/>
            </g>
            <path d="M-84 -64 H70" fill="none" stroke="#ffe1ad" stroke-opacity=".42" stroke-width="1.4" stroke-linecap="round"/>
            <path d="M-84 -13 H70" fill="none" stroke="#2b180d" stroke-opacity=".4" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M-81 -17 H67" fill="none" stroke="#d7ae6e" stroke-opacity=".25" stroke-width="1"/>
            <rect x="-76" y="-59" width="138" height="40" rx="3" fill="none" stroke="#f8dca8" stroke-opacity=".2" stroke-width="1.2"/>
            <rect x="-76" y="-57.6" width="138" height="40" rx="3" fill="none" stroke="#2c190d" stroke-opacity=".18" stroke-width="1"/>
          </g>
          ${fan(-80.5, -60.5, 1, 1, 10.5)}
          ${fan(66.5, -60.5, -1, 1, 10.5)}
          ${fan(-80.5, -15.5, 1, -1, 10.5)}
          ${fan(66.5, -15.5, -1, -1, 10.5)}
          <!-- 황동 잠금판: 타원 에스커천, 열쇠 구멍, 미세 각인 -->
          <g>
            <ellipse cx="-7" cy="-38" rx="11" ry="14" fill="#c6a05d" stroke="#6e512a" stroke-width="1.2"/>
            <ellipse cx="-7" cy="-38" rx="7.8" ry="10.8" fill="none" stroke="#f5d99a" stroke-opacity=".4" stroke-width=".8"/>
            <circle cx="-7" cy="-41" r="2.4" fill="#302117"/>
            <path d="M-9.3 -40 L-4.7 -40 L-5.8 -32.8 Q-7 -31.8 -8.2 -32.8 Z" fill="#302117"/>
            <path d="M-13.7 -45.6 Q-13.1 -49.1 -9.8 -50.5" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1" stroke-linecap="round"/>
            <g fill="#6e512a" opacity=".5"><circle cx="-7" cy="-49.1" r=".7"/><circle cx="-14.3" cy="-42.4" r=".65"/><circle cx=".3" cy="-42.4" r=".65"/><circle cx="-7" cy="-27.6" r=".65"/></g>
          </g>

          <!-- 오른쪽 태엽 열쇠: 에스커천 판, 축과 칼라, 타원 고리 손잡이 -->
          <g>
            <ellipse cx="68" cy="-39" rx="6.5" ry="10.5" fill="#bd9958" stroke="#6c4f28" stroke-width="1.1"/>
            <ellipse cx="68" cy="-39" rx="3.4" ry="5.2" fill="#392717"/>
            <path d="M63.8 -45 Q64.2 -48 67 -48.8" fill="none" stroke="#f6dca1" stroke-opacity=".45" stroke-width="1" stroke-linecap="round"/>
            <rect x="68" y="-42.5" width="34" height="7" rx="3.2" fill="#c09b5a" stroke="#6e522b" stroke-width="1"/>
            <path d="M73 -41 H98" fill="none" stroke="#f5d592" stroke-opacity=".5" stroke-width="1.4" stroke-linecap="round"/>
            <rect x="74" y="-46" width="4" height="14" rx="2" fill="#d1ae69" stroke="#6e522b" stroke-width=".9"/>
            <rect x="82" y="-45" width="3.2" height="12" rx="1.6" fill="#d1ae69" stroke="#6e522b" stroke-width=".9"/>
            <rect x="96" y="-48" width="5" height="18" rx="2.2" fill="#bb9554" stroke="#6e522b" stroke-width="1.1"/>
            <ellipse cx="110" cy="-39" rx="11" ry="17" fill="none" stroke="#b38e4c" stroke-width="5.5"/>
            <ellipse cx="110" cy="-39" rx="11" ry="17" fill="none" stroke="#f1d897" stroke-opacity=".55" stroke-width="1.5"/>
            <circle cx="110" cy="-58.2" r="4.2" fill="#c09b5a" stroke="#6e522b" stroke-width="1"/>
            <circle cx="110" cy="-19.8" r="4.2" fill="#b08b4c" stroke="#6e522b" stroke-width="1"/>
            <circle cx="110" cy="-58.2" r="1.4" fill="#7a5a2e"/><circle cx="110" cy="-19.8" r="1.4" fill="#6e512a"/>
            <path d="M101 -49 Q103 -53 106 -55" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.2" stroke-linecap="round"/>
          </g>
        </g>`, 92);
    },

    /* ── 8. 요가 · 웰니스 (4종) ─────────────────────────────────────────── */
    yogamat(bay, item) {
      const a = esc(item.accent || '#678876');
      // 천연 코르크 미세 입자 패턴 (앞면/윗면/측면 명암 반영)
      const corkPts = [
        // 아래 블록 앞면
        [15, -45, 1.3, 0], [24, -42, 1.0, 1], [36, -46, 1.4, 0], [50, -43, 1.1, 2], [63, -45, 1.3, 0], [72, -41, 1.0, 1],
        [18, -32, 1.2, 1], [29, -35, 1.5, 0], [60, -33, 1.2, 0], [70, -31, 1.4, 2],
        [16, -18, 1.1, 0], [26, -21, 1.4, 2], [35, -13, 1.0, 1], [54, -15, 1.3, 0], [66, -19, 1.2, 1], [73, -10, 1.1, 0],
        [20, -7, 1.2, 2], [44, -6, 1.0, 0], [62, -7, 1.3, 1],
        // 아래 블록 오른쪽 측면 (어두운 톤)
        [80, -44, 1.1, 2], [85, -36, 1.3, 2], [81, -24, 1.2, 2], [86, -15, 1.0, 2],
        // 위 블록 앞면 & 윗면
        [19, -82, 1.2, 0], [31, -78, 1.4, 1], [45, -83, 1.1, 0], [58, -79, 1.3, 2], [69, -81, 1.0, 0],
        [23, -68, 1.3, 2], [37, -71, 1.1, 0], [51, -66, 1.4, 1], [64, -70, 1.2, 0], [72, -62, 1.1, 2],
        [26, -58, 1.0, 1], [42, -57, 1.3, 0], [58, -59, 1.1, 2],
        [30, -90, 1.1, 1], [48, -91, 1.3, 0], [64, -89, 1.0, 1],
        [78, -78, 1.2, 2], [82, -66, 1.1, 2], [79, -56, 1.0, 2]
      ].map(([x, y, r, t]) => {
        const fill = t === 0 ? '#8c5c30' : t === 1 ? '#f5ddb2' : '#633d1d';
        const op = t === 2 ? '.42' : '.38';
        return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"/>`;
      }).join('');

      // 매트 미세 와플 직물 텍스처 (세로/가로 교차 음각)
      let matGrid = '';
      for (let x = -72; x <= -16; x += 7) {
        matGrid += `<path d="M${x} -152 V-6"/>`;
      }
      for (let y = -142; y <= -14; y += 14) {
        matGrid += `<path d="M-76 ${y} Q-44 ${y + 7} -12 ${y}"/>`;
      }

      return wrap(bay, 224, 186, `
        <defs>
          <clipPath id="ym-body-${bay.id}">
            <path d="M-76 -156 C-76 -169 -12 -169 -12 -156 L-12 -10 C-12 2 -76 2 -76 -10 Z"/>
          </clipPath>
          <linearGradient id="ym-cyl-${bay.id}" x1="0" x2="1">
            <stop offset="0" stop-color="#14211b" stop-opacity=".28"/>
            <stop offset=".16" stop-color="#fffaf0" stop-opacity=".24"/>
            <stop offset=".34" stop-color="#fffaf0" stop-opacity=".08"/>
            <stop offset=".68" stop-color="#121e18" stop-opacity=".06"/>
            <stop offset=".88" stop-color="#0f1a15" stop-opacity=".36"/>
            <stop offset="1" stop-color="#1c2c24" stop-opacity=".22"/>
          </linearGradient>
          <linearGradient id="ym-strap-${bay.id}" x1="0" x2="1">
            <stop offset="0" stop-color="#6b3e22"/>
            <stop offset=".24" stop-color="#a86d43"/>
            <stop offset=".52" stop-color="#8b5532"/>
            <stop offset=".86" stop-color="#522e18"/>
            <stop offset="1" stop-color="#3c2010"/>
          </linearGradient>
          <linearGradient id="ym-cork-front-${bay.id}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#deb784"/>
            <stop offset=".58" stop-color="#cb9d68"/>
            <stop offset="1" stop-color="#b4834e"/>
          </linearGradient>
          <linearGradient id="ym-cork-top-${bay.id}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#efd4aa"/>
            <stop offset="1" stop-color="#d4aa75"/>
          </linearGradient>
        </defs>

        <!-- 접지 그림자 (매트 & 코르크 블록) -->
        <ellipse cx="-44" cy="-1.5" rx="35" ry="4.6" fill="#0b0502" opacity=".48"/>
        <ellipse cx="48" cy="-1.5" rx="44" ry="4.4" fill="#0b0502" opacity=".44"/>

        <!-- 뒤쪽 매트 어깨끈 (가죽 스트랩 고리) -->
        <path d="M-74 -109 C-91 -93 -91 -61 -74 -45" fill="none" stroke="#3c2010" stroke-width="7.2" stroke-linecap="round"/>
        <path d="M-74 -109 C-90 -93 -90 -61 -74 -45" fill="none" stroke="#8a5432" stroke-width="5.2" stroke-linecap="round"/>
        <path d="M-75 -107 C-88 -92 -88 -62 -75 -47" fill="none" stroke="#c88d60" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M-74 -108 C-89 -92 -89 -62 -74 -46" fill="none" stroke="#f2d6ae" stroke-opacity=".35" stroke-width=".85" stroke-dasharray="2.4 2.4"/>

        <!-- 왼쪽: 세워둔 돌돌 말린 프리미엄 요가매트 -->
        <path d="M-76 -156 C-76 -169 -12 -169 -12 -156 L-12 -10 C-12 2 -76 2 -76 -10 Z" fill="${a}"/>
        <g clip-path="url(#ym-body-${bay.id})">
          <!-- 원통 입체 쉐이딩 + 와플 직조 미세 결 -->
          <rect x="-78" y="-170" width="68" height="174" fill="url(#ym-cyl-${bay.id})"/>
          <g fill="none" stroke="#fff8eb" stroke-opacity=".06" stroke-width=".9">${matGrid}</g>
          <path d="M-76 -16 C-56 -5 -32 -5 -12 -16 V4 H-76 Z" fill="#0d1712" opacity=".32"/>
          <!-- 매트 말린 바깥 이음매(살짝 겹친 끝단 세로 라인) -->
          <path d="M-24 -146 V-4" stroke="#13201a" stroke-opacity=".36" stroke-width="1.8"/>
          <path d="M-25.5 -146 V-4" stroke="#fff8eb" stroke-opacity=".18" stroke-width="1"/>

          <!-- 상단/하단 가죽 스트랩 아래 드리운 그림자 -->
          <path d="M-78 -100 Q-44 -89 -10 -100 V-95 Q-44 -84 -78 -95 Z" fill="#0d1612" opacity=".36"/>
          <path d="M-78 -40 Q-44 -29 -10 -40 V-35 Q-44 -24 -78 -35 Z" fill="#0d1612" opacity=".36"/>

          <!-- 상단 새들 가죽 스트랩 -->
          <path d="M-78 -117 Q-44 -106 -10 -117 V-100 Q-44 -89 -78 -100 Z" fill="url(#ym-strap-${bay.id})"/>
          <path d="M-78 -117 Q-44 -106 -10 -117" fill="none" stroke="#e2b082" stroke-opacity=".55" stroke-width="1.2"/>
          <path d="M-78 -100 Q-44 -89 -10 -100" fill="none" stroke="#2c160a" stroke-opacity=".65" stroke-width="1.3"/>
          <path d="M-76 -113 Q-44 -102 -12 -113 M-76 -104 Q-44 -93 -12 -104" fill="none" stroke="#f5d9b2" stroke-opacity=".38" stroke-width=".85" stroke-dasharray="2.6 2.2"/>

          <!-- 하단 새들 가죽 스트랩 -->
          <path d="M-78 -57 Q-44 -46 -10 -57 V-40 Q-44 -29 -78 -40 Z" fill="url(#ym-strap-${bay.id})"/>
          <path d="M-78 -57 Q-44 -46 -10 -57" fill="none" stroke="#e2b082" stroke-opacity=".55" stroke-width="1.2"/>
          <path d="M-78 -40 Q-44 -29 -10 -40" fill="none" stroke="#2c160a" stroke-opacity=".65" stroke-width="1.3"/>
          <path d="M-76 -53 Q-44 -42 -12 -53 M-76 -44 Q-44 -33 -12 -44" fill="none" stroke="#f5d9b2" stroke-opacity=".38" stroke-width=".85" stroke-dasharray="2.6 2.2"/>

          <!-- 중앙 세로 손잡이 스트랩 + 그림자 -->
          <rect x="-48" y="-104" width="12.5" height="58" fill="#141e19" opacity=".28"/>
          <rect x="-50" y="-104" width="11.5" height="58" fill="url(#ym-strap-${bay.id})" stroke="#3c2010" stroke-width=".8"/>
          <path d="M-47.8 -102 V-48 M-40.8 -102 V-48" stroke="#f2d6ae" stroke-opacity=".38" stroke-width=".8" stroke-dasharray="2.2 2.2"/>

          <!-- 하단 직조 코튼 브랜드 라벨 -->
          <rect x="-66" y="-27" width="18" height="10" rx="1.6" fill="#f2e8d5" stroke="#a69478" stroke-width=".7"/>
          <path d="M-62.5 -22 H-51.5" stroke="#6c5a46" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>
        </g>
        <!-- 매트 바깥 윤곽 미세 테두리 -->
        <path d="M-76 -156 L-76 -10 C-76 2 -12 2 -12 -10 L-12 -156" fill="none" stroke="#18241e" stroke-opacity=".45" stroke-width="1.1"/>

        <!-- 입체 황동 버클 & 리벳 (상/하) -->
        <g>
          <rect x="-52.5" y="-110" width="16.5" height="12.5" rx="3" fill="none" stroke="#5b3e1b" stroke-width="4.4"/>
          <rect x="-52.5" y="-110" width="16.5" height="12.5" rx="3" fill="none" stroke="url(#brass)" stroke-width="2.9"/>
          <path d="M-50 -108.8 H-38.5" stroke="#fff2c8" stroke-opacity=".75" stroke-width=".9" stroke-linecap="round"/>
          <path d="M-51 -103.8 H-37.5" stroke="#cfa45c" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="-44.2" cy="-103.8" r="1.4" fill="#6b4a22"/>
          <circle cx="-44.2" cy="-91" r="1.7" fill="#d8b26a" stroke="#6b4a22" stroke-width=".7"/>
          <circle cx="-44.7" cy="-91.5" r=".6" fill="#fff6d6"/>
        </g>
        <g>
          <rect x="-52.5" y="-50" width="16.5" height="12.5" rx="3" fill="none" stroke="#5b3e1b" stroke-width="4.4"/>
          <rect x="-52.5" y="-50" width="16.5" height="12.5" rx="3" fill="none" stroke="url(#brass)" stroke-width="2.9"/>
          <path d="M-50 -48.8 H-38.5" stroke="#fff2c8" stroke-opacity=".75" stroke-width=".9" stroke-linecap="round"/>
          <path d="M-51 -43.8 H-37.5" stroke="#cfa45c" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="-44.2" cy="-43.8" r="1.4" fill="#6b4a22"/>
          <circle cx="-44.2" cy="-58" r="1.7" fill="#d8b26a" stroke="#6b4a22" stroke-width=".7"/>
          <circle cx="-44.7" cy="-58.5" r=".6" fill="#fff6d6"/>
        </g>

        <!-- 상단 소용돌이(스파이럴) 말린 단면: 2중 쿠션층(안쪽 크림 폼 + 바깥 컬러) -->
        <ellipse cx="-44" cy="-156" rx="32" ry="11.8" fill="${a}" stroke="#1c2a24" stroke-opacity=".55" stroke-width="1.2"/>
        <ellipse cx="-44" cy="-156" rx="30.8" ry="10.8" fill="#efe6d5" opacity=".78"/>
        <path d="M-14.8 -156 C-14.8 -162.2 -28.4 -165.8 -44 -165.8 C-59.6 -165.8 -72.2 -161.6 -72.2 -156 C-72.2 -150.2 -58.8 -146.2 -44 -146.2 C-30.2 -146.2 -20.2 -149.8 -20.2 -155.2 C-20.2 -159.6 -31 -162.6 -44 -162.6 C-55.4 -162.6 -64.4 -159.4 -64.4 -155.5 C-64.4 -151.6 -54.8 -149.2 -44 -149.2 C-34.8 -149.2 -28.2 -151.8 -28.2 -155.3 C-28.2 -158.1 -35.8 -159.8 -44 -159.8 C-50.6 -159.8 -55.4 -157.8 -55.4 -155.6 C-55.4 -153.4 -49.8 -152.2 -44 -152.2" fill="none" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M-15.6 -156 C-15.6 -161.6 -28.8 -165 -44 -165 C-59 -165 -71.2 -161 -71.2 -156 C-71.2 -150.8 -58.2 -147.2 -44 -147.2 C-30.8 -147.2 -21.2 -150.4 -21.2 -155.2 C-21.2 -159.2 -31.6 -161.8 -44 -161.8 C-54.8 -161.8 -63.4 -158.9 -63.4 -155.5 C-63.4 -152.2 -54.2 -150 -44 -150 C-35.5 -150 -29.2 -152.3 -29.2 -155.3" fill="none" stroke="#18241e" stroke-opacity=".44" stroke-width="1.15" stroke-linecap="round"/>
        <path d="M-70 -158 C-66 -163.5 -52 -166.5 -36 -166" fill="none" stroke="#fffaf0" stroke-opacity=".6" stroke-width="1.3" stroke-linecap="round"/>
        <ellipse cx="-44" cy="-155.6" rx="6.2" ry="2.4" fill="#18241f" opacity=".76"/>
        <ellipse cx="-44" cy="-155.2" rx="4.2" ry="1.4" fill="#0b110e" opacity=".75"/>

        <!-- 오른쪽: 모서리 면취된 천연 코르크 요가 블록 2단 적층 -->
        <g>
          <!-- 아래 블록 -->
          <path d="M12 -49 L25 -58 H89 L76 -49 Z" fill="url(#ym-cork-top-${bay.id})" stroke="#966a3c" stroke-opacity=".45" stroke-width=".9"/>
          <path d="M76 -49 L89 -58 V-9 L76 0 Z" fill="#9a6e41" stroke="#6b4825" stroke-opacity=".45" stroke-width=".9"/>
          <path d="M76 -49 L89 -58 V-52 L76 -43 Z" fill="#c79b6a" opacity=".4"/>
          <path d="M76 -12 L89 -20 V-9 L76 0 Z" fill="#5e3d1d" opacity=".32"/>
          <rect x="12" y="-49" width="64" height="49" rx="4.5" fill="url(#ym-cork-front-${bay.id})" stroke="#8e6337" stroke-opacity=".55" stroke-width="1"/>
          <!-- 면취(베벨) 하이라이트 & 하단 접지 그늘 -->
          <path d="M16 -47.4 H72" stroke="#fff0d2" stroke-opacity=".75" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M13.6 -45 V-5" stroke="#f9e3be" stroke-opacity=".45" stroke-width="1.3" stroke-linecap="round"/>
          <path d="M12.5 -7 H75.5 V-2.5 Q75.5 -.5 72 -.5 H16 Q12.5 -.5 12.5 -2.5 Z" fill="#6b4522" opacity=".34"/>
          <!-- 레이저 각인 연꽃 만다라 엠블럼 -->
          <g transform="translate(44 -23.5)" fill="none" stroke="#7c4e24" stroke-linecap="round" stroke-linejoin="round">
            <circle r="13.5" stroke-opacity=".28" stroke-width=".9" stroke-dasharray="1.8 2.2"/>
            <path d="M0 -9.5 C3.8 -5 3.8 1.5 0 6 C-3.8 1.5 -3.8 -5 0 -9.5 Z" stroke-opacity=".6" stroke-width="1.35"/>
            <path d="M0 6 C-6.5 4.8 -10.8 -.5 -10.8 -6 C-5.5 -5 -2 -1 0 6 Z" stroke-opacity=".55" stroke-width="1.25"/>
            <path d="M0 6 C6.5 4.8 10.8 -.5 10.8 -6 C5.5 -5 2 -1 0 6 Z" stroke-opacity=".55" stroke-width="1.25"/>
            <path d="M-12 8.2 Q0 10.5 12 8.2" stroke-opacity=".45" stroke-width="1.1"/>
            <circle cx="0" cy="-11.5" r="1.1" fill="#7c4e24" fill-opacity=".55" stroke="none"/>
          </g>

          <!-- 위 블록이 아래 블록 윗면에 드리우는 그림자 -->
          <path d="M15 -49 L25 -55.5 H83 L74 -49 Z" fill="#4f2f12" opacity=".36"/>

          <!-- 위 블록 (자연스럽게 2px 어긋나게 올림) -->
          <g transform="translate(3 -50)">
            <path d="M11 -35 L23 -43.5 H83 L71 -35 Z" fill="url(#ym-cork-top-${bay.id})" stroke="#966a3c" stroke-opacity=".45" stroke-width=".9"/>
            <path d="M24 -42 H80" stroke="#fff5de" stroke-opacity=".65" stroke-width="1.2" stroke-linecap="round"/>
            <path d="M71 -35 L83 -43.5 V-8.5 L71 0 Z" fill="#9c7043" stroke="#6b4825" stroke-opacity=".45" stroke-width=".9"/>
            <path d="M71 -10 L83 -18 V-8.5 L71 0 Z" fill="#5b3a1a" opacity=".3"/>
            <rect x="11" y="-35" width="60" height="35" rx="4.5" fill="url(#ym-cork-front-${bay.id})" stroke="#8e6337" stroke-opacity=".55" stroke-width="1"/>
            <path d="M15 -33.4 H67" stroke="#fff2d6" stroke-opacity=".8" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M12.6 -31 V-4" stroke="#fae6c4" stroke-opacity=".48" stroke-width="1.3" stroke-linecap="round"/>
            <path d="M11.5 -5.5 H70.5 V-2 Q70.5 -.5 67 -.5 H15 Q11.5 -.5 11.5 -2 Z" fill="#694320" opacity=".28"/>
            <path d="M26 -17.5 H56" stroke="#85562a" stroke-opacity=".28" stroke-width="1.1" stroke-linecap="round"/>
          </g>
          <!-- 천연 코르크 입자 질감 -->
          ${corkPts}
        </g>`, 92);
    },

    singingbowl(bay, item) {
      const a = esc(item.accent || '#d4a14f');
      // 36개 망치 단조(해머링) 미세 패싯 패턴
      const hammerRows = [
        [-78, 9, 54], [-66, 8, 52], [-53, 7, 46], [-41, 6, 36]
      ];
      let hammerMarkup = '';
      for (const [yy, count, span] of hammerRows) {
        for (let i = 0; i < count; i++) {
          const u = count > 1 ? i / (count - 1) : .5;
          const x = -14 + (u - .5) * 2 * span;
          const y = yy + Math.cos((u - .5) * Math.PI) * 7.5;
          const rx = 5.4 + (i % 2) * 1.1;
          const ry = 3.6 + ((i + 1) % 2) * .7;
          const isLit = u < .42;
          const fill = isLit ? '#fff4d0' : '#4f2f0c';
          const op = isLit ? (.16 + (1 - u) * .08).toFixed(2) : (.14 + u * .12).toFixed(2);
          hammerMarkup += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${op}"/>`;
        }
      }
      // 상단 림 아래 각인된 티베트 연꽃·무한매듭 장식 띠
      let chasedBand = '';
      for (let i = 0; i < 15; i++) {
        const u = i / 14;
        const x = -66 + u * 104;
        const y = -89 + Math.sin(u * Math.PI) * 9.5;
        chasedBand += `<circle cx="${f(x)}" cy="${f(y)}" r="1.35" fill="#5e3a12" opacity=".52"/>`;
        if (i < 14) {
          const x2 = x + 3.7;
          const y2 = -89 + Math.sin(((i + .5) / 14) * Math.PI) * 9.5;
          chasedBand += `<path d="M${f(x2 - 1.8)} ${f(y2 - 1.2)} L${f(x2)} ${f(y2 + 1.4)} L${f(x2 + 1.8)} ${f(y2 - 1.2)}" fill="none" stroke="#ffebb8" stroke-opacity=".35" stroke-width=".9"/>`;
        }
      }
      // 방석 둘레 실크 주름(플리츠)
      let pleats = '';
      for (let i = 0; i < 11; i++) {
        const u = i / 10;
        const x = -60 + u * 92;
        const dx = (u - .5) * 6;
        pleats += `<path d="M${f(x)} -26 Q${f(x + dx)} -15 ${f(x + dx * .5)} -3" fill="none" stroke="#3c131a" stroke-opacity=".36" stroke-width="1.3" stroke-linecap="round"/>`;
      }

      return wrap(bay, 218, 168, `
        <defs>
          <clipPath id="sbowl-clip-${bay.id}">
            <path d="M-76 -100 C-76 -51 -54 -21 -14 -21 C26 -21 48 -51 48 -100 Z"/>
          </clipPath>
          <linearGradient id="sb-metal-${bay.id}" x1="0" y1="0" x2="1" y2=".15">
            <stop offset="0" stop-color="#a8762c"/>
            <stop offset=".16" stop-color="#f7df9d"/>
            <stop offset=".3" stop-color="#fff0be"/>
            <stop offset=".48" stop-color="${a}"/>
            <stop offset=".78" stop-color="#8c5c1e"/>
            <stop offset=".93" stop-color="#59370f"/>
            <stop offset="1" stop-color="#9e6d2c"/>
          </linearGradient>
          <radialGradient id="sb-inside-${bay.id}" cx="38%" cy="32%" r="72%">
            <stop offset="0" stop-color="#9c6c28"/>
            <stop offset=".55" stop-color="#5d3b12"/>
            <stop offset="1" stop-color="#362008"/>
          </radialGradient>
          <linearGradient id="sb-cushion-${bay.id}" x1="0" x2="1">
            <stop offset="0" stop-color="#5a2029"/>
            <stop offset=".26" stop-color="#963e4b"/>
            <stop offset=".56" stop-color="#7c2e3a"/>
            <stop offset="1" stop-color="#45161e"/>
          </linearGradient>
          <linearGradient id="sb-wood-${bay.id}" x1="0" x2="1">
            <stop offset="0" stop-color="#94603d"/>
            <stop offset=".45" stop-color="#623a22"/>
            <stop offset="1" stop-color="#331c0f"/>
          </linearGradient>
          <linearGradient id="sb-suede-${bay.id}" x1="0" x2="1">
            <stop offset="0" stop-color="#f4e5ca"/>
            <stop offset=".5" stop-color="#d7be98"/>
            <stop offset="1" stop-color="#9c805a"/>
          </linearGradient>
        </defs>

        <!-- 바닥 접지 그림자 -->
        <ellipse cx="-14" cy="-1.5" rx="56" ry="4.5" fill="#0b0502" opacity=".5"/>

        <!-- 자수 실크 링 방석 쿠션 (입체 주름 + 금실 테두리 + 술) -->
        <path d="M-68 -13 C-68 -29 -45 -35 -14 -35 C17 -35 40 -29 40 -13 C40 -2 19 0 -14 0 C-47 0 -68 -2 -68 -13 Z" fill="url(#sb-cushion-${bay.id})" stroke="#3b1219" stroke-width="1"/>
        ${pleats}
        <!-- 방석 상단 빛 반사 & 금실 브로케이드 띠 -->
        <path d="M-60 -24 C-38 -31 10 -31 32 -24" fill="none" stroke="#c96b77" stroke-opacity=".42" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M-64 -11 C-44 -2 16 -2 36 -11" fill="none" stroke="#e8c376" stroke-opacity=".82" stroke-width="2" stroke-dasharray="4.2 3.2" stroke-linecap="round"/>
        <path d="M-63 -14.5 C-44 -6 16 -6 35 -14.5" fill="none" stroke="#b5893e" stroke-opacity=".55" stroke-width=".9"/>
        <path d="M-68 -10 C-68 -2 -45 0 -14 0 C17 0 40 -2 40 -10 C22 -3.5 -50 -3.5 -68 -10 Z" fill="#2c0c12" opacity=".46"/>
        <!-- 양쪽 금실 술(태슬) -->
        <g>
          <path d="M-67 -10 L-73 -2 L-64 -3 Z" fill="#c79c4e"/>
          <circle cx="-67" cy="-10" r="3" fill="#e8c47a" stroke="#7d5922" stroke-width=".8"/>
          <path d="M39 -10 L45 -2 L36 -3 Z" fill="#b3883e"/>
          <circle cx="39" cy="-10" r="3" fill="#deb86c" stroke="#7d5922" stroke-width=".8"/>
        </g>
        <!-- 방석 윗면에 볼이 누르는 깊은 그늘 -->
        <ellipse cx="-14" cy="-24" rx="44" ry="8" fill="#23090e" opacity=".62"/>

        <!-- 해머링 수공예 황동 티베트 싱잉볼 -->
        <path d="M-76 -100 C-76 -51 -54 -21 -14 -21 C26 -21 48 -51 48 -100 Z" fill="url(#sb-metal-${bay.id})" stroke="#5e3b14" stroke-width="1.15"/>
        <g clip-path="url(#sbowl-clip-${bay.id})">
          <!-- 하단 쿠션 반사광 & 깊은 하부 그늘 -->
          <path d="M-76 -42 Q-14 -22 48 -42 V-18 H-76 Z" fill="#3a1c08" opacity=".34"/>
          <path d="M-60 -94 C-57 -58 -46 -32 -32 -22 H-45 C-58 -33 -66 -60 -67 -94 Z" fill="#fffaf0" opacity=".28"/>
          <path d="M32 -92 C30 -58 21 -34 10 -24 H20 C31 -34 39 -58 40 -92 Z" fill="#ffe09e" opacity=".18"/>
          <!-- 36개 수공예 해머링 딤플 -->
          ${hammerMarkup}
          <!-- 이중 각인 홈 + 티베트 문양 띠 -->
          <path d="M-76 -92 Q-14 -80 48 -92" fill="none" stroke="#5a3812" stroke-opacity=".62" stroke-width="1.5"/>
          <path d="M-76 -84 Q-14 -72 48 -84" fill="none" stroke="#5a3812" stroke-opacity=".58" stroke-width="1.4"/>
          <path d="M-76 -82.6 Q-14 -70.6 48 -82.6" fill="none" stroke="#ffefb8" stroke-opacity=".48" stroke-width="1"/>
          ${chasedBand}
        </g>

        <!-- 싱잉볼 상단 베벨 림 & 선반 가공 내부 공명면 -->
        <ellipse cx="-14" cy="-100" rx="62" ry="14.6" fill="#eed290" stroke="#6b4518" stroke-width="1.35"/>
        <ellipse cx="-14" cy="-100" rx="56.5" ry="11.8" fill="url(#sb-inside-${bay.id})"/>
        <!-- 선반 깎임 동심원 결 -->
        <ellipse cx="-14" cy="-98.8" rx="49" ry="9.2" fill="none" stroke="#b8883c" stroke-opacity=".35" stroke-width="1"/>
        <ellipse cx="-14" cy="-98" rx="37" ry="6.4" fill="none" stroke="#cfa052" stroke-opacity=".35" stroke-width=".95"/>
        <ellipse cx="-14" cy="-97.4" rx="23" ry="3.8" fill="none" stroke="#e4be73" stroke-opacity=".32" stroke-width=".9"/>
        <ellipse cx="-14" cy="-97" rx="10" ry="1.8" fill="#2c1705" opacity=".45"/>
        <!-- 림 상단 강렬한 금속 스페큘러 광택 -->
        <path d="M-71 -103.5 A62 14.6 0 0 1 -22 -114.2" fill="none" stroke="#fff9e2" stroke-opacity=".85" stroke-width="2" stroke-linecap="round"/>
        <path d="M-66 -94.5 Q-14 -82.5 38 -94.5" fill="none" stroke="#fff6d4" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>

        <!-- 오른쪽: 싱잉볼 곡면에 물리적으로 밀착해 기대어 놓은 원목·스웨이드 말렛 -->
        <g>
          <!-- 말렛이 볼 오른쪽 아래에 드리우는 미세한 접촉 그림자 -->
          <path d="M29 -42 L41 -70 L45 -68 L33 -38 Z" fill="#1e0e04" opacity=".32"/>
          <ellipse cx="44" cy="-1.5" rx="16" ry="3.4" fill="#0b0502" opacity=".46"/>
          <!-- 로즈우드 선반 가공 손잡이 -->
          <path d="M24 -4 L54 -101 L66.5 -96.5 L35.5 -.5 Q29 1.5 24 -4 Z" fill="url(#sb-wood-${bay.id})" stroke="#2a160b" stroke-width=".95"/>
          <!-- 나무 결 & 깎인 장식 링 -->
          <path d="M27 -5 L55.5 -98" fill="none" stroke="#b87f56" stroke-opacity=".58" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M32 -22 L43 -18 M35 -31 L46 -27" fill="none" stroke="#2a150a" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M32.5 -23.2 L43.2 -19.2" fill="none" stroke="#c89062" stroke-opacity=".45" stroke-width=".9" stroke-linecap="round"/>
          <!-- 하단 황동 엔드캡 -->
          <path d="M24 -4 Q29 1.5 35.5 -.5 L37.5 -6 Q31.5 -4 26 -9 Z" fill="url(#brass)" stroke="#5c3d19" stroke-width=".8"/>
          <!-- 스웨이드 가죽 타구부 -->
          <path d="M41 -65 L54 -105 C57 -113 71.5 -108 68.5 -99 L55.5 -60 Q48 -58 41 -65 Z" fill="url(#sb-suede-${bay.id})" stroke="#7c603e" stroke-width=".95"/>
          <path d="M44.5 -66 L56.5 -103.5" fill="none" stroke="#fff8e8" stroke-opacity=".68" stroke-width="2" stroke-linecap="round"/>
          <!-- 스웨이드 봉제선 스티치 -->
          <path d="M51 -62 L63 -99" fill="none" stroke="#856542" stroke-opacity=".5" stroke-width=".9" stroke-dasharray="2.4 2.2"/>
          <!-- 가죽 매듭 링 & 황동 장식 -->
          <path d="M40.5 -65.5 Q48.5 -62.5 56 -59" fill="none" stroke="#5c381c" stroke-width="4" stroke-linecap="round"/>
          <path d="M41 -65.5 Q48.5 -62.5 55.5 -59.5" fill="none" stroke="#d8b068" stroke-width="1.5" stroke-linecap="round"/>
        </g>`, 90);
    },

    yogapose(bay, item) {
      const a = esc(item.accent || '#ece3d5');
      // 황동 후광 아치 둘레 미세 방사형 각인 눈금 (armillary/compass 스타일)
      let haloTicks = '';
      for (let i = 0; i < 48; i++) {
        const ang = i * 7.5 * Math.PI / 180;
        const major = i % 4 === 0;
        const r1 = major ? 59.8 : 61.5;
        const r2 = 64.5;
        haloTicks += `<path d="M${f(Math.sin(ang) * r1)} ${f(-Math.cos(ang) * r1)} L${f(Math.sin(ang) * r2)} ${f(-Math.cos(ang) * r2)}" stroke-opacity="${major ? '.7' : '.38'}" stroke-width="${major ? 1.15 : .75}"/>`;
      }
      return wrap(bay, 178, 196, `
        <defs>
          <linearGradient id="yp-stone-${bay.id}" x1=".15" y1="0" x2=".95" y2=".9">
            <stop offset="0" stop-color="#fbf7ef"/>
            <stop offset=".42" stop-color="${a}"/>
            <stop offset=".8" stop-color="#c9bca9"/>
            <stop offset="1" stop-color="#a89a87"/>
          </linearGradient>
          <linearGradient id="yp-wood-${bay.id}" x1="0" x2="1">
            <stop offset="0" stop-color="#7c5539"/>
            <stop offset=".35" stop-color="#5d3c26"/>
            <stop offset=".82" stop-color="#3e2616"/>
            <stop offset="1" stop-color="#2c190e"/>
          </linearGradient>
          <linearGradient id="yp-petal-l-${bay.id}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#dce4da"/>
            <stop offset="1" stop-color="#9db0a0"/>
          </linearGradient>
          <linearGradient id="yp-petal-r-${bay.id}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#b8c7b9"/>
            <stop offset="1" stop-color="#7c9080"/>
          </linearGradient>
        </defs>

        <!-- 바닥 접지 그림자 -->
        <ellipse cx="0" cy="-1.5" rx="64" ry="4.5" fill="#0b0502" opacity=".48"/>

        <!-- 뒤쪽 각인 황동 후광 링 (받침대에 직결된 아치형 오브제 프레임) -->
        <g>
          <circle cx="0" cy="-103" r="64.5" fill="none" stroke="#573b20" stroke-opacity=".58" stroke-width="7.2"/>
          <circle cx="0" cy="-103" r="64.5" fill="none" stroke="url(#brass)" stroke-width="5.2"/>
          <path d="M-61 -123 A64.5 64.5 0 0 1 18 -165" fill="none" stroke="#fff3cd" stroke-opacity=".78" stroke-width="1.5" stroke-linecap="round"/>
          <circle cx="0" cy="-103" r="60" fill="none" stroke="#f0d28f" stroke-opacity=".35" stroke-width=".9"/>
          <circle cx="0" cy="-103" r="59.2" fill="#ffeec8" opacity=".055"/>
          <g transform="translate(0 -103)" fill="none" stroke="#5b3e1c">${haloTicks}</g>
          <!-- 정점 황동 보주 장식 -->
          <circle cx="0" cy="-170" r="3.4" fill="#e5c17a" stroke="#6b4a22" stroke-width=".9"/>
          <circle cx="-1" cy="-171" r="1.1" fill="#fff6d8"/>
        </g>

        <!-- 3단 건축적 월넛 + 황동 인레이 좌대 (bust/armillary 급 조각 받침대) -->
        <g>
          <!-- 1단 하부 받침 -->
          <path d="M-62 -11 L-56 -16 H56 L62 -11 Z" fill="#825a3d"/>
          <rect x="-62" y="-11" width="124" height="11" rx="2.4" fill="url(#yp-wood-${bay.id})" stroke="#2a170c" stroke-width=".9"/>
          <path d="M-59 -9.4 H59" stroke="#b98a5f" stroke-opacity=".45" stroke-width="1.2" stroke-linecap="round"/>
          <path d="M-61 -3 H61 V-.5 H-61 Z" fill="#1e0f07" opacity=".48"/>
          <!-- 황동 인레이 띠 -->
          <rect x="-54" y="-18.5" width="108" height="3.2" rx="1.2" fill="url(#brass)" stroke="#5c3e1b" stroke-width=".7"/>
          <path d="M-50 -17.6 H18" stroke="#fff3cc" stroke-opacity=".7" stroke-width=".9" stroke-linecap="round"/>
          <!-- 2단 원목 좌대 + 중앙 오목 음각 패널 -->
          <path d="M-51 -27 L-46 -31.5 H46 L51 -27 Z" fill="#8b6244"/>
          <rect x="-51" y="-27" width="102" height="9" rx="1.8" fill="url(#yp-wood-${bay.id})" stroke="#2a170c" stroke-width=".85"/>
          <rect x="-32" y="-24.6" width="64" height="4.2" rx="1" fill="none" stroke="#c89e5a" stroke-opacity=".5" stroke-width=".9"/>
          <path d="M-47 -26 H47" stroke="#c79a6b" stroke-opacity=".42" stroke-width="1.1"/>
          <!-- 황동 후광 링을 좌대에 고정하는 양쪽 황동 브래킷 핀 -->
          <rect x="-42.5" y="-33.5" width="7" height="4.5" rx="1.4" fill="url(#brass)" stroke="#5b3e1b" stroke-width=".75"/>
          <rect x="35.5" y="-33.5" width="7" height="4.5" rx="1.4" fill="url(#brass)" stroke="#5b3e1b" stroke-width=".75"/>
        </g>

        <!-- 2중 입체 조각 연꽃 좌대 (9겹 꽃잎 + 잎맥 + 림 광택) -->
        <g>
          <!-- 뒷열 꽃잎 -->
          <path d="M-46 -29 C-62 -41 -58 -56 -40 -52 C-28 -49 -21 -39 -18 -29 Z" fill="#8ea392" stroke="#5c6e60" stroke-width=".85"/>
          <path d="M46 -29 C62 -41 58 -56 40 -52 C28 -49 21 -39 18 -29 Z" fill="#768b7a" stroke="#4d5e51" stroke-width=".85"/>
          <path d="M-28 -29 C-38 -48 -26 -60 -11 -50 C-4 -44 -2 -36 -2 -29 Z" fill="#a6b9a9" stroke="#647868" stroke-width=".85"/>
          <path d="M28 -29 C38 -48 26 -60 11 -50 C4 -44 2 -36 2 -29 Z" fill="#889c8c" stroke="#55685a" stroke-width=".85"/>
          <!-- 앞열 꽃잎 -->
          <path d="M-40 -27 C-50 -39 -35 -49 -18 -38 C-10 -33 -8 -28 -8 -26 Z" fill="url(#yp-petal-l-${bay.id})" stroke="#6b7e6f" stroke-width=".85"/>
          <path d="M40 -27 C50 -39 35 -49 18 -38 C10 -33 8 -28 8 -26 Z" fill="url(#yp-petal-r-${bay.id})" stroke="#586a5c" stroke-width=".85"/>
          <path d="M-22 -26 C-28 -39 -16 -46 -6 -37 C-2 -33 -1 -29 -1 -26 Z" fill="#d3ded2" stroke="#76897a" stroke-width=".8"/>
          <path d="M22 -26 C28 -39 16 -46 6 -37 C2 -33 1 -29 1 -26 Z" fill="#b3c3b5" stroke="#627566" stroke-width=".8"/>
          <path d="M0 -46 C12 -39 14 -29 11.5 -25 H-11.5 C-14 -29 -12 -39 0 -46 Z" fill="#e5ece3" stroke="#788b7c" stroke-width=".9"/>
          <!-- 중앙 꽃잎 광택 & 잎맥 -->
          <path d="M-5 -40 C-8 -35 -8 -30 -6 -27" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="1.3" stroke-linecap="round"/>
          <path d="M0 -43 V-26 M-30 -39 L-16 -29 M30 -39 L16 -29" fill="none" stroke="#6e8273" stroke-opacity=".42" stroke-width=".95" stroke-linecap="round"/>
        </g>

        <!-- 뮤지엄 조각 석고·설화석고 명상 좌상 (가부좌 + 흐르는 가사 주름 + 선정인) -->
        <g>
          <!-- 1. 넓고 안정적인 가부좌 하체 (무릎과 발이 겹친 조각 볼륨) -->
          <path d="M-49 -36 C-56 -44 -48 -58 -29 -60 H29 C48 -58 56 -44 49 -36 C42 -30 -42 -30 -49 -36 Z" fill="url(#yp-stone-${bay.id})" stroke="#8e8070" stroke-opacity=".55" stroke-width="1"/>
          <!-- 오른쪽 무릎 & 발목 깊은 조각 음영 -->
          <path d="M4 -60 H29 C48 -58 56 -44 49 -36 C44 -31 24 -30 4 -30 C16 -38 18 -50 4 -60 Z" fill="#776859" opacity=".28"/>
          <!-- 가부좌 겹친 다리와 옷자락 조각 주름 -->
          <path d="M-45 -43 C-28 -55 -4 -53 18 -46 C31 -42 42 -40 48 -42" fill="none" stroke="#756657" stroke-opacity=".54" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M-44 -41 C-27 -53 -4 -51 17 -44" fill="none" stroke="#fffdf7" stroke-opacity=".68" stroke-width="1.4" stroke-linecap="round"/>
          <path d="M-38 -35 C-16 -43 12 -45 38 -36" fill="none" stroke="#726354" stroke-opacity=".48" stroke-width="2" stroke-linecap="round"/>
          <path d="M-48 -42 C-44 -50 -36 -55 -26 -57" fill="none" stroke="#fffdf8" stroke-opacity=".7" stroke-width="2.2" stroke-linecap="round"/>

          <!-- 2. 고전 조각상 상체: 자연스럽게 드리워진 숄/가사(draped robe)로 팔과 몸통이 우아하게 이어짐 -->
          <path d="M-12 -111 C-24 -109 -34 -100 -38 -84 C-41 -71 -43 -58 -41 -50 C-36 -45 -22 -42 0 -42 C22 -42 36 -45 41 -50 C43 -58 41 -71 38 -84 C34 -100 24 -109 12 -111 Z" fill="url(#yp-stone-${bay.id})" stroke="#8d7f6f" stroke-opacity=".52" stroke-width="1"/>
          <!-- 오른쪽 상체/팔 조각 그늘 -->
          <path d="M8 -110 C22 -107 33 -98 37 -83 C40 -70 42 -58 40 -50 C36 -46 25 -43 12 -42 C22 -55 24 -78 16 -96 C14 -102 11 -107 8 -110 Z" fill="#756657" opacity=".28"/>
          <!-- 왼쪽 어깨에서 오른쪽 허리로 사선으로 흐르는 조각 로브(가사) 주름 -->
          <path d="M-29 -99 C-18 -86 0 -76 23 -66" fill="none" stroke="#746556" stroke-opacity=".46" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M-30 -97.5 C-19 -84.5 0 -74.5 22 -64.5" fill="none" stroke="#fffdf7" stroke-opacity=".72" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M-34 -87 C-21 -74 -4 -66 19 -58" fill="none" stroke="#78695a" stroke-opacity=".4" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M-34 -85.5 C-21 -72.5 -4 -64.5 18 -56.5" fill="none" stroke="#fffdf7" stroke-opacity=".55" stroke-width="1.3" stroke-linecap="round"/>
          <!-- 좌/우 팔과 허리 사이의 깊은 조각 음영선 (자연스러운 팔 윤곽) -->
          <path d="M-24 -90 C-27 -78 -27 -66 -22 -56 C-18 -52 -12 -50 -6 -49" fill="none" stroke="#726354" stroke-opacity=".52" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M24 -90 C27 -78 27 -66 22 -56 C18 -52 12 -50 6 -49" fill="none" stroke="#6b5c4d" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/>
          <!-- 왼쪽 어깨/상완 햇빛 하이라이트 -->
          <path d="M-26 -102 C-33 -95 -37 -83 -38 -69" fill="none" stroke="#fffdf8" stroke-opacity=".75" stroke-width="2.6" stroke-linecap="round"/>

          <!-- 3. 무릎 위에 고요히 모은 양손 (선정인 Dhyana Mudra) -->
          <path d="M-19 -51 C-14 -56 14 -56 19 -51 C16 -45 -16 -45 -19 -51 Z" fill="#f6efe3" stroke="#857666" stroke-opacity=".55" stroke-width="1"/>
          <path d="M-12 -52 Q0 -48 12 -52" fill="none" stroke="#8a7b6b" stroke-opacity=".55" stroke-width="1.4" stroke-linecap="round"/>
          <path d="M-9 -53.5 Q0 -56.5 9 -53.5" fill="none" stroke="#fffdf8" stroke-opacity=".8" stroke-width="1.3" stroke-linecap="round"/>
          <!-- 손 위 작은 황금 명상 구슬 포인트 -->
          <circle cx="0" cy="-53.5" r="2.6" fill="url(#brass)" stroke="#704f22" stroke-width=".6"/>
          <circle cx="-.8" cy="-54.3" r=".8" fill="#fff6d6"/>

          <!-- 4. 조각된 목 & 쇄골 음영 -->
          <path d="M-9 -122 C-9 -116 -10.5 -112 -15 -109 C-8 -105 8 -105 15 -109 C10.5 -112 9 -116 9 -122 Z" fill="#dcd1c1"/>
          <path d="M-7 -120 C-7 -115 -8 -111 -11 -109 L-4 -108 C-2 -111 -2 -116 -2 -120 Z" fill="#fffaf2" opacity=".7"/>
          <path d="M4 -122 C4.5 -116 6 -112 12 -109 L15 -109 C10.5 -112 9 -116 9 -122 Z" fill="#776859" opacity=".3"/>
          <path d="M-14 -109 Q0 -103 14 -109" fill="none" stroke="#756657" stroke-opacity=".46" stroke-width="1.6" stroke-linecap="round"/>

          <!-- 5. 귀 & 고전 조각 얼굴 & 상투(탑노트) -->
          <path d="M-14.5 -137 C-18.5 -139 -20 -134 -19 -128 C-18.5 -123 -16.5 -120 -14.5 -121 Z" fill="#dfd4c4" stroke="#8f8171" stroke-opacity=".45" stroke-width=".8"/>
          <path d="M14.5 -137 C18.5 -139 20 -134 19 -128 C18.5 -123 16.5 -120 14.5 -121 Z" fill="#cbbda9" stroke="#807262" stroke-opacity=".45" stroke-width=".8"/>
          <!-- 상투(탑노트) + 황동 머리띠 -->
          <ellipse cx="0" cy="-154" rx="7.6" ry="6.8" fill="url(#yp-stone-${bay.id})" stroke="#8d7f6f" stroke-opacity=".52" stroke-width=".9"/>
          <path d="M-4.5 -157.5 A6 5 0 0 1 2 -159" fill="none" stroke="#fffdf8" stroke-opacity=".7" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M-7 -148.5 Q0 -146.5 7 -148.5" fill="none" stroke="url(#brass)" stroke-width="2" stroke-linecap="round"/>
          <!-- 정교하게 조각된 얼굴 -->
          <path d="M-14 -144 C-16 -137 -16 -129 -13.5 -123 C-10.5 -118 -5 -115 0 -114.5 C5 -115 10.5 -118 13.5 -123 C16 -129 16 -137 14 -144 C10 -150 -10 -150 -14 -144 Z" fill="url(#yp-stone-${bay.id})" stroke="#8e8070" stroke-opacity=".55" stroke-width=".95"/>
          <!-- 머리카락 파도 조각 라인 -->
          <path d="M-14 -141 C-9 -146 -4 -147 0 -145.5 C4 -147 9 -146 14 -141" fill="none" stroke="#8c7d6d" stroke-opacity=".55" stroke-width="1.4" stroke-linecap="round"/>
          <path d="M-11 -144 C-6 -147.5 -2 -148 0 -147" fill="none" stroke="#fffdf8" stroke-opacity=".7" stroke-width="1.5" stroke-linecap="round"/>
          <!-- 오른쪽 얼굴 조각 음영 + 왼쪽 광대/이마 하이라이트 -->
          <path d="M4 -147 C11 -144 15 -136 14.5 -127 C13.5 -121 9 -117 4 -115 C8 -120 9.5 -132 7 -142 Z" fill="#776859" opacity=".25"/>
          <path d="M-10 -138 C-12 -133 -11.5 -126 -8.5 -121" fill="none" stroke="#fffdf8" stroke-opacity=".62" stroke-width="2.2" stroke-linecap="round"/>
          <!-- 고요히 감은 눈썹·눈꺼풀·코·미소 -->
          <path d="M-10.5 -136.5 Q-6.5 -138.8 -2.5 -136.2 M2.5 -136.2 Q6.5 -138.8 10.5 -136.5" fill="none" stroke="#7d6e5f" stroke-opacity=".55" stroke-width="1.15" stroke-linecap="round"/>
          <path d="M-9.5 -132.5 Q-6 -130.2 -2.8 -132.5 M2.8 -132.5 Q6 -130.2 9.5 -132.5" fill="none" stroke="#6c5d4e" stroke-opacity=".72" stroke-width="1.35" stroke-linecap="round"/>
          <path d="M0 -135.5 L-.8 -127 Q0 -126 1.2 -127" fill="none" stroke="#8c7d6d" stroke-opacity=".5" stroke-width="1.05" stroke-linecap="round"/>
          <path d="M-.4 -134.5 L-.9 -128" fill="none" stroke="#fffdf8" stroke-opacity=".75" stroke-width="1.2" stroke-linecap="round"/>
          <path d="M-4 -122.2 Q0 -120.2 4 -122.2" fill="none" stroke="#7d6e5f" stroke-opacity=".62" stroke-width="1.15" stroke-linecap="round"/>
          <circle cx="0" cy="-139.2" r="1.05" fill="#cfa45c" opacity=".78"/>
        </g>`, 80);
    },

    yogabolster(bay, item) {
      const a = esc(item.accent || '#7f9a8e');
      // 린넨 직물 크로스해치 미세 질감
      let linenWeave = '';
      for (let x = -94; x <= 6; x += 8) {
        linenWeave += `<path d="M${x} -72 Q${x + 4} -36 ${x} 0"/>`;
      }
      for (let y = -64; y <= -8; y += 8) {
        linenWeave += `<path d="M-102 ${y} H24"/>`;
      }
      // 요가 휠 코르크 입자 질감
      const wheelCork = [
        [8, -138], [22, -145], [38, -147], [56, -143], [72, -133], [84, -118],
        [92, -98], [95, -76], [93, -54], [86, -34], [74, -17], [56, -8],
        [-6, -124], [-18, -104], [-22, -82], [18, -141], [48, -144], [80, -106], [89, -64]
      ].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 1.4 : 1.05}" fill="${i % 2 === 0 ? '#784e26' : '#f7e0b8'}" opacity=".42"/>`).join('');

      return wrap(bay, 224, 174, `
        <defs>
          <clipPath id="yb-bolster-${bay.id}">
            <path d="M-78 -72 H8 C24 -72 34 -56 34 -36 C34 -16 24 0 8 0 H-78 C-94 0 -102 -16 -102 -36 C-102 -56 -94 -72 -78 -72 Z"/>
          </clipPath>
          <linearGradient id="yb-linen-${bay.id}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#fffaf0" stop-opacity=".24"/>
            <stop offset=".26" stop-color="#fffaf0" stop-opacity=".06"/>
            <stop offset=".68" stop-color="#15221d" stop-opacity=".06"/>
            <stop offset="1" stop-color="#111c18" stop-opacity=".38"/>
          </linearGradient>
          <linearGradient id="yb-wheel-cork-${bay.id}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#e5c393"/>
            <stop offset=".5" stop-color="#cca06d"/>
            <stop offset="1" stop-color="#9c6f41"/>
          </linearGradient>
          <linearGradient id="yb-wheel-wood-${bay.id}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#3c2416"/>
            <stop offset=".45" stop-color="#6b462d"/>
            <stop offset="1" stop-color="#482c1b"/>
          </linearGradient>
          <radialGradient id="yb-ball-${bay.id}" cx="32%" cy="26%" r="74%">
            <stop offset="0" stop-color="#f2c494"/>
            <stop offset=".38" stop-color="#d28d59"/>
            <stop offset=".8" stop-color="#96562b"/>
            <stop offset="1" stop-color="#5e3114"/>
          </radialGradient>
        </defs>

        <!-- 접지 그림자 (휠, 볼스터, 코르크 볼) -->
        <ellipse cx="40" cy="-1.5" rx="44" ry="4.2" fill="#0b0502" opacity=".46"/>
        <ellipse cx="-38" cy="-1.5" rx="64" ry="4.6" fill="#0b0502" opacity=".5"/>
        <ellipse cx="78" cy="-1.2" rx="18" ry="3.4" fill="#0b0502" opacity=".48"/>

        <!-- 뒤쪽 오른쪽: 밴트우드 월넛 + 코르크 요가 휠 (3D 원통 두께) -->
        <g>
          <!-- 휠 뒤쪽 외피/내피 돌출 두께 (3/4 우측 원근) -->
          <path fill-rule="evenodd" d="M46 -148 A63 74 0 1 0 46 0 A63 74 0 1 0 46 -148 Z M46 -131 A48 57 0 1 1 46 -17 A48 57 0 1 1 46 -131 Z" fill="#94683c" stroke="#5b3b1e" stroke-width="1"/>
          <!-- 안쪽 밴트우드 내벽(곡면 원목 결이 보임) -->
          <path d="M34 -131 A48 57 0 0 1 82 -74 A48 57 0 0 1 34 -17 L46 -17 A48 57 0 0 0 94 -74 A48 57 0 0 0 46 -131 Z" fill="url(#yb-wheel-wood-${bay.id})"/>
          <path d="M34 -131 A48 57 0 0 0 -14 -74 A48 57 0 0 0 34 -17 L46 -17 A48 57 0 0 1 -2 -74 A48 57 0 0 1 46 -131 Z" fill="#513220"/>
          <path d="M4 -116 A46 54 0 0 0 -4 -52" fill="none" stroke="#8f6342" stroke-opacity=".42" stroke-width="2" stroke-linecap="round"/>
          <!-- 앞쪽 코르크 휠 링 -->
          <path fill-rule="evenodd" d="M33 -148 A63 74 0 1 0 33 0 A63 74 0 1 0 33 -148 Z M33 -131 A48 57 0 1 1 33 -17 A48 57 0 1 1 33 -131 Z" fill="url(#yb-wheel-cork-${bay.id})" stroke="#7c542c" stroke-width="1.05"/>
          <!-- 합판 3중 라미네이션 내벽 링 (디테일) -->
          <path fill-rule="evenodd" d="M33 -135 A51 60 0 1 0 33 -13 A51 60 0 1 0 33 -135 Z M33 -130 A46.5 55.5 0 1 1 33 -18 A46.5 55.5 0 1 1 33 -130 Z" fill="#5e3d26"/>
          <ellipse cx="33" cy="-74" rx="49" ry="58" fill="none" stroke="#c89e68" stroke-opacity=".42" stroke-width="1"/>
          <!-- 휠 좌상단 스페큘러 림 광택 & 코르크 점 -->
          <path d="M-20 -112 A62 73 0 0 1 66 -140" fill="none" stroke="#fff0d0" stroke-opacity=".68" stroke-width="2" stroke-linecap="round"/>
          <path d="M-8 -108 A50 58 0 0 1 56 -126" fill="none" stroke="#d8ae78" stroke-opacity=".42" stroke-width="1.2" stroke-linecap="round"/>
          ${wheelCork}
        </g>

        <!-- 앞쪽 왼쪽: 테일러드 린넨 요가 볼스터 (직조 질감 + 파이핑 + 스티치 손잡이) -->
        <g>
          <!-- 볼스터가 뒤쪽 휠에 드리우는 접촉 그림자 -->
          <ellipse cx="18" cy="-36" rx="22" ry="34" fill="#170d06" opacity=".32"/>
          <path d="M-78 -72 H8 C24 -72 34 -56 34 -36 C34 -16 24 0 8 0 H-78 C-94 0 -102 -16 -102 -36 C-102 -56 -94 -72 -78 -72 Z" fill="${a}" stroke="#2b3d36" stroke-opacity=".55" stroke-width="1.05"/>
          <g clip-path="url(#yb-bolster-${bay.id})">
            <rect x="-104" y="-74" width="142" height="76" fill="url(#yb-linen-${bay.id})"/>
            <g fill="none" stroke="#fff8ec" stroke-opacity=".07" stroke-width=".85">${linenWeave}</g>
            <!-- 원단 부드러운 볼륨 주름 -->
            <path d="M-66 -70 Q-60 -36 -66 -2 M-32 -70 Q-26 -36 -32 -2" fill="none" stroke="#182621" stroke-opacity=".16" stroke-width="2" stroke-linecap="round"/>
            <path d="M-64 -68 Q-58 -36 -64 -4 M-30 -68 Q-24 -36 -30 -4" fill="none" stroke="#fffaf0" stroke-opacity=".14" stroke-width="1.4" stroke-linecap="round"/>
            <!-- 상단 소프트 하이라이트 밴드 -->
            <path d="M-84 -63 H2" fill="none" stroke="#fffaf0" stroke-opacity=".28" stroke-width="3.2" stroke-linecap="round"/>
            <!-- 왼쪽 끝단 면 직조 라벨 태그 -->
            <rect x="-86" y="-22" width="17" height="9" rx="1.4" fill="#f3ead8" stroke="#9e8e74" stroke-width=".7"/>
            <path d="M-82.5 -17.5 H-72.5" stroke="#6d5d4b" stroke-width="1.2" stroke-linecap="round" opacity=".68"/>
          </g>
          <!-- 왼쪽 곡선 파이핑 코드 -->
          <path d="M-78 -71.5 C-93.5 -71.5 -101.5 -55.5 -101.5 -36 C-101.5 -16.5 -93.5 -.5 -78 -.5" fill="none" stroke="#ece2cf" stroke-opacity=".55" stroke-width="2.2"/>
          <!-- 오른쪽 단면(엔드캡) + 오목 명암 + 크림 파이핑 -->
          <ellipse cx="9" cy="-36" rx="22.5" ry="35.6" fill="${a}"/>
          <ellipse cx="9" cy="-36" rx="22.5" ry="35.6" fill="#182420" opacity=".2"/>
          <ellipse cx="7" cy="-36" rx="18" ry="29" fill="#fffaf0" opacity=".06"/>
          <!-- 파이핑 테두리 (바깥 그림자 + 톤맞춘 린넨 코드) -->
          <ellipse cx="9" cy="-36" rx="23.2" ry="36.2" fill="none" stroke="#283832" stroke-opacity=".44" stroke-width="1.2"/>
          <ellipse cx="9" cy="-36" rx="22" ry="35.2" fill="none" stroke="#d9e3dc" stroke-opacity=".68" stroke-width="2.1"/>
          <!-- 손잡이 스트랩이 엔드캡에 드리우는 그림자 -->
          <path d="M12 -56 C19 -43 19 -29 12 -16" fill="none" stroke="#15211c" stroke-opacity=".32" stroke-width="7.2" stroke-linecap="round"/>
          <!-- 톤온톤 헤링본 코튼 손잡이 스트랩 + 사각 박음질 + 황동 리벳 -->
          <path d="M9.5 -58 C17 -44 17 -28 9.5 -14" fill="none" stroke="#c9d5cd" stroke-width="6.6" stroke-linecap="round"/>
          <path d="M9.5 -58 C17 -44 17 -28 9.5 -14" fill="none" stroke="#eef4ef" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M10.5 -56 C16.5 -43 16.5 -29 10.5 -16" fill="none" stroke="#7d9186" stroke-width="1.05" stroke-dasharray="2.2 2.2"/>
          <rect x="6" y="-61.5" width="7" height="7" rx="1.2" fill="#bac8bf" stroke="#6c8075" stroke-width=".75"/>
          <rect x="6" y="-17.5" width="7" height="7" rx="1.2" fill="#bac8bf" stroke="#6c8075" stroke-width=".75"/>
          <circle cx="9.5" cy="-58" r="1.7" fill="url(#brass)" stroke="#6b4a22" stroke-width=".6"/>
          <circle cx="9.5" cy="-14" r="1.7" fill="url(#brass)" stroke="#6b4a22" stroke-width=".6"/>
        </g>

        <!-- 앞쪽 오른쪽: 입체 3D 코르크 근막 마사지 볼 -->
        <g transform="translate(77 -20)">
          <circle cx="0" cy="0" r="19.5" fill="url(#yb-ball-${bay.id})" stroke="#5e3214" stroke-opacity=".55" stroke-width="1"/>
          <ellipse cx="-6.8" cy="-7.6" rx="6.6" ry="4.2" transform="rotate(-28 -6.8 -7.6)" fill="#fff3de" opacity=".44"/>
          <path d="M12.5 12 A18 18 0 0 1 -9 16" fill="none" stroke="#e4b07e" stroke-opacity=".28" stroke-width="1.6" stroke-linecap="round"/>
          <g fill="#562c11" opacity=".45">
            <circle cx="-8.5" cy="-1.5" r="1.45"/><circle cx="3" cy="-8.5" r="1.25"/><circle cx="8.5" cy="2.5" r="1.5"/>
            <circle cx="-2" cy="9.5" r="1.35"/><circle cx="-9.5" cy="6.5" r="1.15"/><circle cx="1.5" cy="1.2" r="1.25"/>
            <circle cx="9.5" cy="-6" r="1.1"/><circle cx="5.5" cy="9.5" r="1.15"/><circle cx="-4" cy="-12" r="1.0"/>
          </g>
          <g fill="#fae2c4" opacity=".48">
            <circle cx="-4.5" cy="-9.2" r="1.1"/><circle cx="-11.5" cy="1.5" r="1.0"/><circle cx="2" cy="-3.2" r="1.0"/>
            <circle cx="-6" cy="4.2" r=".95"/>
          </g>
        </g>`, 92);
    },
  };

  const CATALOG = [
    // 독서 · 문구 (11)
    { id: 'notebook',    label: '하드커버 노트',   group: '독서 · 문구', accent: '#537364' },
    { id: 'bookstand',   label: '원목 독서대',     group: '독서 · 문구', accent: '#b95c44' },
    { id: 'dictionary',  label: '두꺼운 사전 더미', group: '독서 · 문구', accent: '#2f4557' },
    { id: 'bookmarks',   label: '책갈피 꽂이',     group: '독서 · 문구', accent: '#cf6c53' },
    { id: 'typewriter',  label: '빈티지 타자기',   group: '독서 · 문구', accent: '#4f7368' },
    { id: 'sketchbook',  label: '스프링 스케치북', group: '독서 · 문구', accent: '#d6895a' },
    { id: 'letter',      label: '실링왁스 편지',   group: '독서 · 문구', accent: '#b8483c' },
    { id: 'notepad',     label: '메모패드',        group: '독서 · 문구', accent: '#e8c468' },
    { id: 'clipboard',   label: '우드 클립보드',   group: '독서 · 문구', accent: '#7c563a' },
    { id: 'stamps',      label: '우드 스탬프',     group: '독서 · 문구', accent: '#a84b3e' },
    { id: 'pencils',     label: '색연필 꽂이',     group: '독서 · 문구', accent: '#4e6f63' },
    // 작업 · 테크 (11)
    { id: 'lingodock',   label: 'LingoDock 자막독', group: '작업 · 테크', accent: '#2dd4bf', keywords: 'lingodock 링고독 자막 번역 udemy 강의 크롬 확장' },
    { id: 'tablet',      label: '태블릿 & 펜슬',   group: '작업 · 테크', accent: '#68a69a' },
    { id: 'monitor',     label: '미니 모니터',     group: '작업 · 테크', accent: '#e0a958' },
    { id: 'keyboard',    label: '기계식 키보드',   group: '작업 · 테크', accent: '#d67e5c' },
    { id: 'polaroid',    label: '폴라로이드',      group: '작업 · 테크', accent: '#cf624c' },
    { id: 'projector',   label: '미니 빔프로젝터', group: '작업 · 테크', accent: '#d69952' },
    { id: 'calculator',  label: '레트로 계산기',   group: '작업 · 테크', accent: '#cf6b4e' },
    { id: 'gameboy',     label: '미니 게임기',     group: '작업 · 테크', accent: '#a83c5c' },
    { id: 'mic',         label: '스튜디오 마이크', group: '작업 · 테크', accent: '#d6a45c' },
    { id: 'drive',       label: '외장하드 스택',   group: '작업 · 테크', accent: '#5d8a9c' },
    { id: 'camcorder',   label: '레트로 캠코더',   group: '작업 · 테크', accent: '#cf6a52' },
    // 식물 · 자연 (12)
    { id: 'monstera',    label: '몬스테라 화분',   group: '식물 · 자연', accent: '#487658' },
    { id: 'succulent',   label: '다육이 미니팟',   group: '식물 · 자연', accent: '#6d9b7e' },
    { id: 'vinepot',     label: '넝쿨 화분',       group: '식물 · 자연', accent: '#5d8a69' },
    { id: 'bonsai',      label: '미니 분재',       group: '식물 · 자연', accent: '#4f7a5a' },
    { id: 'driedflower', label: '드라이플라워',    group: '식물 · 자연', accent: '#d9986c' },
    { id: 'terrarium',   label: '유리 테라리움',   group: '식물 · 자연', accent: '#5d8f6e' },
    { id: 'tulip',       label: '튤립 유리병',     group: '식물 · 자연', accent: '#d96c62' },
    { id: 'sunflower',   label: '해바라기 화병',   group: '식물 · 자연', accent: '#ebb446' },
    { id: 'mushroom',    label: '숲속 버섯',       group: '식물 · 자연', accent: '#c95c48' },
    { id: 'shelljar',    label: '바다유리 병',     group: '식물 · 자연', accent: '#7bb2bd' },
    { id: 'coral',       label: '산호 오브제',     group: '식물 · 자연', accent: '#de7c68' },
    { id: 'fishbowl',    label: '미니 어항',       group: '식물 · 자연', accent: '#e88b4c' },
    // 카페 · 다과 (14)
    { id: 'dripper',     label: '커피 드리퍼',     group: '카페 · 다과', accent: '#b86246' },
    { id: 'mokapot',     label: '모카포트',        group: '카페 · 다과', accent: '#cfc8bc' },
    { id: 'mug',         label: '따뜻한 머그컵',   group: '카페 · 다과', accent: '#e8dcc8' },
    { id: 'teapot',      label: '도자기 티팟',     group: '카페 · 다과', accent: '#5d8072' },
    { id: 'matcha',      label: '말차 다완 & 차선', group: '카페 · 다과', accent: '#79a85d' },
    { id: 'wine',        label: '와인병 & 잔',     group: '카페 · 다과', accent: '#8c2f3b' },
    { id: 'whiskey',     label: '위스키 온더락',   group: '카페 · 다과', accent: '#cf823a' },
    { id: 'cake',        label: '딸기 조각케이크', group: '카페 · 다과', accent: '#d95d54' },
    { id: 'croissant',   label: '크루아상 접시',   group: '카페 · 다과', accent: '#d9934c' },
    { id: 'donut',       label: '글레이즈 도넛',   group: '카페 · 다과', accent: '#e08982' },
    { id: 'macaron',     label: '마카롱 타워',     group: '카페 · 다과', accent: '#e69b8c' },
    { id: 'jamjar',      label: '수제 잼 병',      group: '카페 · 다과', accent: '#c44d47' },
    { id: 'thermos',     label: '빈티지 보온병',   group: '카페 · 다과', accent: '#4f6d63' },
    { id: 'coffeetin',   label: '원두 캐니스터',   group: '카페 · 다과', accent: '#354957' },
    // 음악 · 취미 (11)
    { id: 'turntable',   label: 'LP 턴테이블',     group: '음악 · 취미', accent: '#cf6a52' },
    { id: 'guitar',      label: '어쿠스틱 기타',   group: '음악 · 취미', accent: '#c9884c' },
    { id: 'cassette',    label: '카세트 테이프',   group: '음악 · 취미', accent: '#d68256' },
    { id: 'headphones',  label: '헤드폰 거치대',   group: '음악 · 취미', accent: '#3a4c5e' },
    { id: 'metronome',   label: '우드 메트로놈',   group: '음악 · 취미', accent: '#7c5338' },
    { id: 'palette',     label: '우드 팔레트',     group: '음악 · 취미', accent: '#cf6a52' },
    { id: 'yarn',        label: '뜨개질 실타래',   group: '음악 · 취미', accent: '#c96f5d' },
    { id: 'chess',       label: '체스 킹 & 폰',    group: '음악 · 취미', accent: '#efe6d6' },
    { id: 'dice',        label: '보드게임 주사위', group: '음악 · 취미', accent: '#c95c48' },
    { id: 'telescope',   label: '황동 망원경',     group: '음악 · 취미', accent: '#e5c07b' },
    { id: 'compass',     label: '회중 나침반',     group: '음악 · 취미', accent: '#cf5746' },
    // 인테리어 (9)
    { id: 'snowglobe',   label: '겨울 스노우볼',   group: '인테리어',    accent: '#5d86a6' },
    { id: 'moonlamp',    label: '달 무드등',       group: '인테리어',    accent: '#fae0a2' },
    { id: 'candlestick', label: '황동 촛대',       group: '인테리어',    accent: '#f5ebda' },
    { id: 'diffuser',    label: '리드 디퓨저',     group: '인테리어',    accent: '#c99b63' },
    { id: 'incense',     label: '인센스 홀더',     group: '인테리어',    accent: '#a67b56' },
    { id: 'bust',        label: '미니 석고상',     group: '인테리어',    accent: '#efe7d8' },
    { id: 'mirror',      label: '황동 탁상거울',   group: '인테리어',    accent: '#b58d54' },
    { id: 'armillary',   label: '황동 천구의',     group: '인테리어',    accent: '#d9b36c' },
    { id: 'trophy',      label: '황동 트로피',     group: '인테리어',    accent: '#e2bc6b' },
    // 반려 · 컬렉션 (13)
    { id: 'tuxedocat',   label: '턱시도 고양이',   group: '반려 · 컬렉션', accent: '#242c36' },
    { id: 'shiba',       label: '시바견 피규어',   group: '반려 · 컬렉션', accent: '#d99552' },
    { id: 'teddy',       label: '빈티지 곰인형',   group: '반려 · 컬렉션', accent: '#a8764c' },
    { id: 'rocketfig',   label: '로켓 피규어',     group: '반려 · 컬렉션', accent: '#d95b3c' },
    { id: 'astronaut',   label: '우주비행사',      group: '반려 · 컬렉션', accent: '#e09a4c' },
    { id: 'matryoshka',  label: '마트료시카',      group: '반려 · 컬렉션', accent: '#c94c42' },
    { id: 'robot',       label: '레트로 로봇',     group: '반려 · 컬렉션', accent: '#688ea3' },
    { id: 'crane',       label: '종이학',          group: '반려 · 컬렉션', accent: '#f2e6d0' },
    { id: 'paperboat',   label: '종이배',          group: '반려 · 컬렉션', accent: '#f5ede0' },
    { id: 'balloon',     label: '열기구 오브제',   group: '반려 · 컬렉션', accent: '#d96c54' },
    { id: 'shipbottle',  label: '병 속 범선',      group: '반려 · 컬렉션', accent: '#4e7a96' },
    { id: 'catpot',      label: '고양이 화분',     group: '반려 · 컬렉션', accent: '#5d8a69' },
    { id: 'musicbox',    label: '우드 오르골',     group: '반려 · 컬렉션', accent: '#7c5338' },
    // 요가 · 웰니스 (4)
    { id: 'yogamat',     label: '요가매트 & 블록', group: '요가 · 웰니스', accent: '#6f8f7c', keywords: '요가 매트 코르크 블록 스트레칭 필라테스 운동 웰니스 yoga mat block' },
    { id: 'singingbowl', label: '황동 싱잉볼',     group: '요가 · 웰니스', accent: '#d6a455', keywords: '요가 명상 싱잉볼 티베트 황동 사운드 힐링 웰니스 singing bowl meditation' },
    { id: 'yogapose',    label: '연꽃 명상 오브제', group: '요가 · 웰니스', accent: '#ebe1d4', keywords: '요가 명상 연꽃 가부좌 아사나 피규어 조각상 웰니스 yoga lotus pose meditation' },
    { id: 'yogabolster', label: '요가 볼스터·휠',   group: '요가 · 웰니스', accent: '#8da399', keywords: '요가 볼스터 쿠션 요가휠 요가링 마사지볼 스트레칭 필라테스 yoga bolster wheel' }
  ];

  window.STUDIO_EXTRA_OBJECTS = { BUILDERS, CATALOG };
})();
