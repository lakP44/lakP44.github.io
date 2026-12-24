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
      const a = esc(item.accent || '#537364');
      return wrap(bay, 192, 174, `
        <rect x="-70" y="-154" width="118" height="154" rx="8" fill="${a}"/>
        <rect x="-70" y="-154" width="16" height="154" rx="4" fill="#18231e" opacity=".28"/>
        <rect x="22" y="-154" width="9" height="154" fill="#1a211e" opacity=".68"/>
        <rect x="-42" y="-116" width="52" height="24" rx="3" fill="#f7efe0" opacity=".92"/>
        <path d="M-32 -106 H0 M-32 -99 H-10" stroke="#5b4d3f" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
        <!-- 노트 옆 바닥에 닿아 기대어 둔 연필 -->
        <g transform="translate(68 0) rotate(-11)">
          <rect x="-5" y="-134" width="10" height="118" rx="2" fill="#e5b858"/>
          <rect x="-5" y="-134" width="10" height="14" rx="2" fill="#d97f6c"/>
          <rect x="-5" y="-122" width="10" height="4" fill="url(#brass)"/>
          <path d="M-5 -16 L0 0 L5 -16 Z" fill="#f1dcb8"/>
          <path d="M-2 -6 L0 0 L2 -6 Z" fill="#2c241d"/>
        </g>`, 78);
    },

    bookstand(bay, item) {
      const a = esc(item.accent || '#b95c44');
      return wrap(bay, 210, 174, `
        <rect x="-86" y="-14" width="172" height="14" rx="4" fill="url(#shelfFrame)"/>
        <path d="M-76 -14 L-66 -152 H66 L76 -14 Z" fill="#6b4b35"/>
        <rect x="-62" y="-144" width="58" height="122" rx="3" fill="#faf1e0"/>
        <rect x="4" y="-144" width="58" height="122" rx="3" fill="#f3e8d4"/>
        <path d="M0 -144 V-22" stroke="#8b745a" stroke-width="3" opacity=".4"/>
        <path d="M-50 -122 H-14 M-50 -106 H-18 M-50 -90 H-22 M16 -122 H50 M16 -106 H46 M16 -90 H42" stroke="#7d6b57" stroke-width="3.2" stroke-linecap="round" opacity=".7"/>
        <rect x="16" y="-74" width="34" height="26" rx="2" fill="${a}" opacity=".85"/>
        <rect x="-82" y="-22" width="164" height="9" rx="3" fill="url(#brass)"/>`, 84);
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
      return wrap(bay, 174, 184, `
        <!-- 좌측 크림 보태니컬 책갈피 + 실크 태슬 -->
        <g transform="translate(-20 -12) rotate(-10)">
          <rect x="-14" y="-142" width="28" height="114" rx="4" fill="#efe4d0"/>
          <path d="M-2 -118 Q6 -104 -2 -90 M-2 -106 L-9 -112 M-2 -98 L6 -104" fill="none" stroke="#5c7d66" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="0" cy="-130" r="3" fill="#4b3d32"/>
          <path d="M0 -132 C-14 -144 -22 -136 -24 -116" fill="none" stroke="#d9a554" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M-24 -116 L-27 -104 M-24 -116 L-24 -103 M-24 -116 L-21 -104" stroke="#d9a554" stroke-width="1.8" stroke-linecap="round"/>
        </g>
        <!-- 중앙 포인트 달빛 책갈피 -->
        <g transform="translate(2 -12) rotate(2)">
          <rect x="-15" y="-156" width="30" height="128" rx="4.5" fill="${a}"/>
          <rect x="-11" y="-150" width="22" height="114" rx="2.5" fill="none" stroke="#fff4df" stroke-opacity=".35" stroke-width="1.2"/>
          <circle cx="0" cy="-140" r="3.2" fill="#fff5e0"/>
          <circle cx="0" cy="-104" r="8" fill="#f7d68d"/>
          <circle cx="3.5" cy="-106" r="6.5" fill="${a}"/>
          <path d="M-6 -84 H6" stroke="#fff4df" stroke-opacity=".65" stroke-width="2" stroke-linecap="round"/>
        </g>
        <!-- 우측 딥그린 별빛 책갈피 + 태슬 -->
        <g transform="translate(24 -12) rotate(11)">
          <rect x="-14" y="-136" width="28" height="108" rx="4" fill="#3f6158"/>
          <circle cx="0" cy="-124" r="3" fill="#f4e7ce"/>
          <path d="M0 -106 L2 -100 L8 -98 L2 -96 L0 -90 L-2 -96 L-8 -98 L-2 -100 Z" fill="#f5d996"/>
          <path d="M0 -126 C14 -138 22 -130 24 -110" fill="none" stroke="${a}" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M24 -110 L21 -98 M24 -110 L24 -97 M24 -110 L27 -98" stroke="${a}" stroke-width="1.8" stroke-linecap="round"/>
        </g>
        <!-- 세라믹 홀더 컵 -->
        <path d="M-42 -74 H42 L34 0 H-34 Z" fill="url(#mugGrad)"/>
        <path d="M-38 -36 Q0 -30 38 -36" fill="none" stroke="#c7b79e" stroke-opacity=".55" stroke-width="2.2"/>
        <rect x="-45" y="-82" width="90" height="10" rx="4.5" fill="#e2d8c6"/>`, 58);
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
      const a = esc(item.accent || '#a84b3e');
      return wrap(bay, 214, 152, `
        <!-- 좌측 2.5D 빈티지 틴 잉크패드 (뚜껑 열림) -->
        <g transform="translate(-38 0)">
          <path d="M-50 -24 L-44 -58 H40 L46 -24 Z" fill="#2b3844"/>
          <rect x="-46" y="-54" width="84" height="28" rx="3" fill="#394957"/>
          <rect x="-52" y="-24" width="104" height="24" rx="5" fill="#232e38"/>
          <ellipse cx="0" cy="-24" rx="46" ry="8" fill="#182028"/>
          <ellipse cx="0" cy="-24" rx="38" ry="5.5" fill="${a}"/>
        </g>
        <!-- 우측 큰 원목 핸들 스탬프 -->
        <g transform="translate(46 0)">
          <rect x="-36" y="-18" width="72" height="12" rx="3" fill="#7c563a"/>
          <rect x="-34" y="-6" width="68" height="6" rx="2" fill="#3a251a"/>
          <path d="M-12 -18 C-14 -42 -10 -58 -6 -68 H6 C10 -58 14 -42 12 -18 Z" fill="#946a47"/>
          <ellipse cx="0" cy="-80" rx="22" ry="18" fill="#ab7e58"/>
          <ellipse cx="-6" cy="-86" rx="7" ry="4" fill="#fff4df" opacity=".2"/>
        </g>
        <!-- 앞쪽 미니 원형 스탬프 -->
        <g transform="translate(86 0)">
          <rect x="-15" y="-12" width="30" height="8" rx="2" fill="#6b4b35"/>
          <rect x="-14" y="-4" width="28" height="4" rx="1.5" fill="#2b1b13"/>
          <path d="M-6 -12 L-4 -36 H4 L6 -12 Z" fill="#8a6140"/>
          <circle cx="0" cy="-42" r="10" fill="#a27551"/>
        </g>`, 88);
    },

    pencils(bay, item) {
      const a = esc(item.accent || '#4e6f63');
      return wrap(bay, 174, 184, `
        <!-- 4자루 색연필 (전부 깎인 나무 팁 + 컬러 심) -->
        <g transform="translate(-24 -12) rotate(-9)">
          <rect x="-5.5" y="-144" width="11" height="114" rx="1.5" fill="#e5b858"/>
          <path d="M-5.5 -144 L0 -162 L5.5 -144 Z" fill="#f3dfb9"/>
          <path d="M-2.2 -154 L0 -162 L2.2 -154 Z" fill="#d99a26"/>
        </g>
        <g transform="translate(-5 -12) rotate(1)">
          <rect x="-5.5" y="-154" width="11" height="124" rx="1.5" fill="#cf6a52"/>
          <path d="M-5.5 -154 L0 -172 L5.5 -154 Z" fill="#f3dfb9"/>
          <path d="M-2.2 -164 L0 -172 L2.2 -164 Z" fill="#b84a35"/>
        </g>
        <g transform="translate(14 -12) rotate(8)">
          <rect x="-5.5" y="-142" width="11" height="112" rx="1.5" fill="#598299"/>
          <path d="M-5.5 -142 L0 -160 L5.5 -142 Z" fill="#f3dfb9"/>
          <path d="M-2.2 -152 L0 -160 L2.2 -152 Z" fill="#3a5d73"/>
        </g>
        <g transform="translate(30 -12) rotate(15)">
          <rect x="-5" y="-134" width="10" height="104" rx="1.5" fill="#7c9c72"/>
          <path d="M-5 -134 L0 -150 L5 -134 Z" fill="#f3dfb9"/>
          <path d="M-2 -143 L0 -150 L2 -143 Z" fill="#4f6e46"/>
        </g>
        <!-- 세라믹 연필꽂이 컵 -->
        <path d="M-44 -86 H44 V-12 Q44 0 30 0 H-30 Q-44 0 -44 -12 Z" fill="${a}"/>
        <ellipse cx="0" cy="-86" rx="44" ry="7" fill="#3a574d"/>
        <path d="M-44 -72 H44" stroke="#fff5df" stroke-opacity=".22" stroke-width="5"/>
        <path d="M-32 -76 V-14" stroke="#fff5df" stroke-opacity=".14" stroke-width="4" stroke-linecap="round"/>`, 58);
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
      return wrap(bay, 224, 126, `
        <!-- 키보드 스탠드 거치대 (바닥 밀착) -->
        <path d="M-74 0 L-62 -28 H-50 L-58 0 Z M74 0 L62 -28 H50 L58 0 Z" fill="url(#brass)"/>
        <rect x="-96" y="-82" width="192" height="74" rx="9" fill="#dfd7c8"/>
        <rect x="-96" y="-15" width="192" height="7" rx="3" fill="#c2b8a5"/>
        <rect x="-90" y="-76" width="180" height="60" rx="6" fill="#26303b"/>
        <g fill="#f5ede0">
          <rect x="-82" y="-68" width="16" height="13" rx="2.5" fill="${a}"/>
          <rect x="-62" y="-68" width="16" height="13" rx="2.5"/><rect x="-42" y="-68" width="16" height="13" rx="2.5"/><rect x="-22" y="-68" width="16" height="13" rx="2.5"/><rect x="-2" y="-68" width="16" height="13" rx="2.5"/><rect x="18" y="-68" width="16" height="13" rx="2.5"/><rect x="38" y="-68" width="16" height="13" rx="2.5"/><rect x="58" y="-68" width="24" height="13" rx="2.5" fill="#5e7688"/>
          <rect x="-82" y="-50" width="22" height="13" rx="2.5" fill="#5e7688"/><rect x="-56" y="-50" width="16" height="13" rx="2.5"/><rect x="-36" y="-50" width="16" height="13" rx="2.5"/><rect x="-16" y="-50" width="16" height="13" rx="2.5"/><rect x="4" y="-50" width="16" height="13" rx="2.5"/><rect x="24" y="-50" width="16" height="13" rx="2.5"/><rect x="44" y="-50" width="38" height="13" rx="2.5" fill="${a}"/>
          <rect x="-82" y="-32" width="28" height="12" rx="2.5" fill="#5e7688"/><rect x="-48" y="-32" width="94" height="12" rx="2.5"/><rect x="52" y="-32" width="30" height="12" rx="2.5" fill="#5e7688"/>
        </g>
        <!-- 앞쪽 받침 턱 -->
        <rect x="-74" y="-8" width="20" height="8" rx="3" fill="url(#brass)"/>
        <rect x="54" y="-8" width="20" height="8" rx="3" fill="url(#brass)"/>`, 92);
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
      return wrap(bay, 162, 186, `
        <ellipse cx="0" cy="-6" rx="44" ry="8" fill="#232c37"/>
        <rect x="-6" y="-56" width="12" height="50" fill="url(#brass)"/>
        <path d="M-40 -102 V-78 A40 40 0 0 0 40 -78 V-102" fill="none" stroke="url(#brass)" stroke-width="5.5" stroke-linecap="round"/>
        <rect x="-28" y="-164" width="56" height="88" rx="28" fill="#2d3744"/>
        <path d="M-24 -146 H24 M-26 -134 H26 M-26 -122 H26 M-24 -110 H24" stroke="${a}" stroke-opacity=".55" stroke-width="2.6"/>
        <circle cx="0" cy="-94" r="5" fill="${a}"/>`, 52);
    },

    drive(bay, item) {
      const a = esc(item.accent || '#5d8a9c');
      return wrap(bay, 206, 124, `
        <rect x="-86" y="-42" width="172" height="42" rx="8" fill="#26313e"/>
        <rect x="-78" y="-34" width="156" height="26" rx="4" fill="#1b232d"/>
        <circle cx="58" cy="-21" r="4.5" fill="${a}"/>
        <rect x="-64" y="-24" width="76" height="6" rx="3" fill="#fff5e0" opacity=".2"/>
        <rect x="-72" y="-76" width="144" height="32" rx="7" fill="#d8cfc0"/>
        <rect x="-56" y="-63" width="62" height="6" rx="3" fill="#70665a" opacity=".45"/>
        <circle cx="48" cy="-60" r="4" fill="${a}"/>`, 84);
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
      return wrap(bay, 206, 192, `
        <!-- 줄기 -->
        <path d="M-4 -66 C-14 -98 -32 -118 -46 -128 M4 -66 C16 -100 36 -120 48 -132 M0 -66 C-2 -106 2 -136 6 -156 M-8 -66 C-28 -88 -50 -92 -64 -92" fill="none" stroke="#31543d" stroke-width="3.6" stroke-linecap="round"/>
        <!-- 뒤쪽 하트형 갈라진 몬스테라 잎들 -->
        <g transform="translate(-48 -124) rotate(-26)">
          <path d="M0 -30 C16 -30 30 -16 28 2 C26 18 12 26 0 28 C-12 26 -26 18 -28 2 C-30 -16 -16 -30 0 -30 Z" fill="${a}"/>
          <path d="M-26 -8 L-10 -4 M-26 6 L-12 8 M26 -8 L10 -4 M26 6 L12 8" stroke="#22372d" stroke-width="4" stroke-linecap="round"/>
          <path d="M0 -24 V24" stroke="#6aa07d" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>
        </g>
        <g transform="translate(50 -128) rotate(28)">
          <path d="M0 -30 C16 -30 30 -16 28 2 C26 18 12 26 0 28 C-12 26 -26 18 -28 2 C-30 -16 -16 -30 0 -30 Z" fill="${a}"/>
          <path d="M-26 -8 L-10 -4 M-26 6 L-12 8 M26 -8 L10 -4 M26 6 L12 8" stroke="#22372d" stroke-width="4" stroke-linecap="round"/>
          <path d="M0 -24 V24" stroke="#6aa07d" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>
        </g>
        <!-- 중앙 큰 몬스테라 잎 -->
        <g transform="translate(4 -150) rotate(4)">
          <path d="M0 -32 C18 -32 32 -16 30 2 C28 18 14 28 0 30 C-14 28 -28 18 -30 2 C-32 -16 -18 -32 0 -32 Z" fill="#568968"/>
          <path d="M-28 -10 L-11 -5 M-28 5 L-13 7 M28 -10 L11 -5 M28 5 L13 7" stroke="#22372d" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M0 -26 V26" stroke="#7eb390" stroke-opacity=".5" stroke-width="2.2" stroke-linecap="round"/>
        </g>
        <!-- 왼쪽 아래 작은 잎 -->
        <ellipse cx="-58" cy="-94" rx="20" ry="14" transform="rotate(-14 -58 -94)" fill="#5c906e"/>
        <!-- 매트 크림 세라믹 화분 + 흙 -->
        <ellipse cx="0" cy="-70" rx="34" ry="6" fill="#4a3322"/>
        <path d="M-38 -66 H38 L30 0 H-30 Z" fill="#efe6d6"/>
        <rect x="-42" y="-74" width="84" height="12" rx="4.5" fill="#e0d5c1"/>
        <path d="M-32 -32 H32" stroke="#cbbba2" stroke-width="2.2" opacity=".55"/>`, 64);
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
      return wrap(bay, 206, 188, `
        <!-- 원목 플랜트 스탠드 (우드 다리 & 십자 받침 · 바닥 완벽 밀착) -->
        <rect x="-42" y="-58" width="9" height="58" rx="3" fill="#6b4b35"/>
        <rect x="33" y="-58" width="9" height="58" rx="3" fill="#6b4b35"/>
        <rect x="-42" y="-34" width="84" height="8" rx="3" fill="#593d2a"/>
        <!-- 매트 크림 화분 (스탠드 위에 안정 거치) -->
        <path d="M-40 -120 H40 L34 -52 Q34 -44 24 -44 H-24 Q-34 -44 -34 -52 Z" fill="url(#mugGrad)"/>
        <rect x="-43" y="-126" width="86" height="10" rx="4.5" fill="#e5dccb"/>
        <!-- 화분 위 풍성한 잎사귀 왕관 -->
        <g fill="#497356">
          <ellipse cx="-24" cy="-134" rx="18" ry="12" transform="rotate(-18 -24 -134)"/>
          <ellipse cx="22" cy="-134" rx="18" ry="12" transform="rotate(18 22 -134)"/>
          <ellipse cx="0" cy="-142" rx="22" ry="14" fill="${a}"/>
          <ellipse cx="-12" cy="-132" rx="14" ry="10" fill="#6fa07c"/>
          <ellipse cx="14" cy="-132" rx="14" ry="10" fill="#6fa07c"/>
        </g>
        <!-- 우아하게 흘러내리는 아이비/스킨답서스 덩쿨 4줄기 -->
        <path d="M-30 -124 C-56 -110 -70 -76 -64 -34 C-62 -20 -56 -12 -52 -6" fill="none" stroke="#3a5e45" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M-12 -120 C-22 -90 -24 -56 -16 -22" fill="none" stroke="#3a5e45" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M12 -120 C22 -88 26 -54 18 -18" fill="none" stroke="#3a5e45" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M30 -124 C56 -110 70 -76 64 -34 C62 -20 56 -12 52 -6" fill="none" stroke="#3a5e45" stroke-width="2.6" stroke-linecap="round"/>
        <!-- 하트형/물방울형 덩쿨 잎 다층 배치 (좌·중·우 풍성하게) -->
        <g fill="${a}">
          <!-- 왼쪽 덩쿨 -->
          <path d="M-46 -108 C-60 -116 -66 -102 -54 -94 C-46 -90 -42 -100 -46 -108 Z"/>
          <path d="M-64 -84 C-78 -86 -80 -70 -66 -66 C-56 -64 -56 -78 -64 -84 Z" fill="#6fa07c"/>
          <path d="M-54 -64 C-40 -66 -38 -52 -52 -48 C-60 -46 -60 -58 -54 -64 Z"/>
          <path d="M-64 -42 C-76 -42 -78 -28 -64 -24 C-56 -22 -56 -36 -64 -42 Z" fill="#497356"/>
          <path d="M-54 -18 C-64 -16 -62 -4 -50 -4 C-44 -4 -46 -14 -54 -18 Z" fill="#6fa07c"/>
          <!-- 중앙 왼쪽 덩쿨 -->
          <path d="M-20 -98 C-34 -102 -36 -86 -22 -82 C-12 -80 -12 -92 -20 -98 Z" fill="#6fa07c"/>
          <path d="M-16 -70 C-2 -74 0 -58 -14 -54 C-24 -52 -24 -64 -16 -70 Z"/>
          <path d="M-20 -42 C-32 -44 -34 -30 -20 -26 C-10 -24 -10 -36 -20 -42 Z" fill="#497356"/>
          <path d="M-14 -18 C-22 -14 -18 -4 -10 -6 C-4 -8 -6 -16 -14 -18 Z" fill="#6fa07c"/>
          <!-- 중앙 오른쪽 덩쿨 -->
          <path d="M20 -96 C34 -100 36 -84 22 -80 C12 -78 12 -90 20 -96 Z"/>
          <path d="M18 -68 C4 -72 2 -56 16 -52 C26 -50 26 -62 18 -68 Z" fill="#6fa07c"/>
          <path d="M22 -40 C34 -42 36 -28 22 -24 C12 -22 12 -34 22 -40 Z" fill="#497356"/>
          <path d="M16 -16 C24 -12 20 -2 12 -4 C6 -6 8 -14 16 -16 Z" fill="#6fa07c"/>
          <!-- 오른쪽 덩쿨 -->
          <path d="M46 -108 C60 -116 66 -102 54 -94 C46 -90 42 -100 46 -108 Z" fill="#6fa07c"/>
          <path d="M64 -84 C78 -86 80 -70 66 -66 C56 -64 56 -78 64 -84 Z"/>
          <path d="M54 -64 C40 -66 38 -52 52 -48 C60 -46 60 -58 54 -64 Z" fill="#497356"/>
          <path d="M64 -42 C76 -42 78 -28 64 -24 C56 -22 56 -36 64 -42 Z" fill="#6fa07c"/>
          <path d="M54 -18 C64 -16 62 -4 50 -4 C44 -4 46 -14 54 -18 Z"/>
        </g>`, 72);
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
      return wrap(bay, 178, 190, `
        <!-- 마른 줄기 다발 -->
        <path d="M-6 -78 L-34 -152 M-3 -78 L-14 -168 M0 -78 L2 -174 M3 -78 L22 -164 M6 -78 L40 -146" stroke="#856b4e" stroke-width="2.4" stroke-linecap="round"/>
        <!-- 팜파스 / 라그라스 / 보태니컬 드라이플라워 풍성한 이삭 -->
        <g fill="#ebd9bb">
          <ellipse cx="-34" cy="-146" rx="10" ry="18" transform="rotate(-22 -34 -146)"/>
          <ellipse cx="-26" cy="-134" rx="8" ry="13" transform="rotate(-18 -26 -134)"/>
          <ellipse cx="24" cy="-156" rx="11" ry="20" transform="rotate(16 24 -156)"/>
          <ellipse cx="30" cy="-142" rx="8" ry="14" transform="rotate(20 30 -142)"/>
        </g>
        <!-- 중앙 드라이 로즈/플라워 뭉치 -->
        <g fill="${a}">
          <circle cx="-14" cy="-158" r="11"/><circle cx="-6" cy="-166" r="10"/>
          <circle cx="4" cy="-168" r="12"/><circle cx="12" cy="-158" r="9"/>
          <circle cx="40" cy="-140" r="8"/><circle cx="-18" cy="-126" r="7"/>
        </g>
        <g fill="#f5e6cc" opacity=".75">
          <circle cx="-14" cy="-158" r="4"/><circle cx="4" cy="-168" r="4.5"/><circle cx="40" cy="-140" r="3"/>
        </g>
        <!-- 유칼립투스 마른 잎 -->
        <ellipse cx="-26" cy="-106" rx="10" ry="6" transform="rotate(-28 -26 -106)" fill="#7d8c72"/>
        <ellipse cx="26" cy="-110" rx="10" ry="6" transform="rotate(28 26 -110)" fill="#7d8c72"/>
        <!-- 테라코타 도자기 병 & 마끈 리본 -->
        <path d="M-28 0 C-38 -28 -32 -60 -13 -76 V-94 H13 V-76 C32 -60 38 -28 28 0 Z" fill="#a86d4c"/>
        <rect x="-16" y="-96" width="32" height="6" rx="3" fill="#be815e"/>
        <path d="M-15 -78 H15 M-8 -78 L-16 -66 M8 -78 L16 -68" fill="none" stroke="#e8d6b8" stroke-width="2.4" stroke-linecap="round"/>`, 56);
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
      return wrap(bay, 174, 188, `
        <!-- 줄기 & 부드러운 튤립 잎 -->
        <path d="M-4 -20 C-8 -66 -18 -110 -18 -134 M4 -20 C8 -64 20 -106 20 -128" fill="none" stroke="#457050" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M-8 -76 C-34 -92 -40 -116 -32 -136 C-24 -118 -16 -102 -6 -86 Z" fill="#578863"/>
        <path d="M8 -76 C32 -90 40 -112 34 -130 C24 -114 16 -100 6 -86 Z" fill="#4c7a57"/>
        <!-- 좌측 튤립 꽃봉오리 (3겹 꽃잎) -->
        <g transform="translate(-18 -136) rotate(-8)">
          <ellipse cx="0" cy="-14" rx="10" ry="18" fill="${a}"/>
          <path d="M-2 2 C-18 -2 -20 -24 -8 -30 C-10 -16 -6 -6 -2 2 Z" fill="${a}"/>
          <path d="M2 2 C18 -2 20 -24 8 -30 C10 -16 6 -6 2 2 Z" fill="${a}"/>
          <ellipse cx="0" cy="-14" rx="7" ry="14" fill="#fff4e0" opacity=".18"/>
        </g>
        <!-- 우측 살구빛 튤립 꽃봉오리 -->
        <g transform="translate(20 -130) rotate(9)">
          <ellipse cx="0" cy="-13" rx="9.5" ry="16" fill="#eb9f6e"/>
          <path d="M-2 2 C-16 -2 -18 -22 -7 -28 C-9 -15 -5 -5 -2 2 Z" fill="#eb9f6e"/>
          <path d="M2 2 C16 -2 18 -22 7 -28 C9 -15 5 -5 2 2 Z" fill="#eb9f6e"/>
          <ellipse cx="0" cy="-13" rx="6" ry="12" fill="#fff6e0" opacity=".2"/>
        </g>
        <!-- 투명 유리병 & 물 -->
        <path d="M-28 -78 H28 L32 -12 Q32 0 18 0 H-18 Q-32 0 -32 -12 Z" fill="#d9eef5" fill-opacity=".26" stroke="#fff7e8" stroke-opacity=".48" stroke-width="2"/>
        <path d="M-26 -42 Q0 -38 26 -42 L28 -12 Q28 -4 18 -4 H-18 Q-28 -4 -28 -12 Z" fill="#9ac9d8" opacity=".32"/>
        <path d="M-20 -70 V-14" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>`, 54);
    },

    sunflower(bay, item) {
      const a = esc(item.accent || '#ebb446');
      return wrap(bay, 178, 190, `
        <!-- 튼튼한 줄기 & 넓은 잎사귀 -->
        <path d="M0 -68 V-132" stroke="#456e4c" stroke-width="5" stroke-linecap="round"/>
        <path d="M0 -94 C-22 -106 -38 -96 -34 -84 C-22 -78 -8 -84 0 -94 Z" fill="#56875d"/>
        <path d="M0 -106 C20 -116 34 -108 32 -96 C20 -92 8 -98 0 -106 Z" fill="#4c7a53"/>
        <!-- 풍성한 2겹 해바라기 꽃잎 -->
        <g transform="translate(0 -138)">
          <g fill="#d99b32">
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
          <circle r="11" fill="none" stroke="#754f34" stroke-width="2" stroke-dasharray="2.5 2.5"/>
          <circle r="5" fill="#3a2417"/>
        </g>
        <!-- 도자기 화병 -->
        <path d="M-32 -70 H32 L25 0 H-25 Z" fill="url(#mugGrad)"/>
        <rect x="-35" y="-76" width="70" height="9" rx="4" fill="#dfd5c3"/>`, 56);
    },

    mushroom(bay, item) {
      const a = esc(item.accent || '#c95c48');
      return wrap(bay, 188, 166, `
        <!-- 작은 이끼 언덕 베이스 (바닥 밀착) -->
        <path d="M-76 0 C-72 -18 -34 -24 0 -22 C34 -24 72 -18 76 0 Z" fill="#527550"/>
        <path d="M-56 0 C-48 -12 -18 -16 14 -14 C40 -14 58 -8 64 0 Z" fill="#648a5f" opacity=".7"/>
        <!-- 큰 버섯 -->
        <g transform="translate(-24 -8)">
          <path d="M-13 0 C-15 -26 -12 -54 -10 -70 H10 C12 -54 15 -26 13 0 Z" fill="#f5ebda"/>
          <ellipse cx="0" cy="-64" rx="44" ry="10" fill="#dfd0b8"/>
          <path d="M-46 -64 C-46 -120 46 -120 46 -64 C28 -58 -28 -58 -46 -64 Z" fill="${a}"/>
          <circle cx="-18" cy="-88" r="7" fill="#faf2e2"/><circle cx="14" cy="-80" r="6" fill="#faf2e2"/><circle cx="2" cy="-102" r="5.5" fill="#faf2e2"/>
          <circle cx="-28" cy="-72" r="4" fill="#faf2e2" opacity=".9"/>
        </g>
        <!-- 작은 버섯 -->
        <g transform="translate(36 -6) scale(.66)">
          <path d="M-13 0 C-15 -26 -12 -54 -10 -70 H10 C12 -54 15 -26 13 0 Z" fill="#f5ebda"/>
          <ellipse cx="0" cy="-64" rx="44" ry="10" fill="#dfd0b8"/>
          <path d="M-46 -64 C-46 -120 46 -120 46 -64 C28 -58 -28 -58 -46 -64 Z" fill="#e09a56"/>
          <circle cx="-14" cy="-88" r="7" fill="#faf2e2"/><circle cx="16" cy="-82" r="6" fill="#faf2e2"/><circle cx="0" cy="-102" r="4.5" fill="#faf2e2"/>
        </g>`, 76);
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
      return wrap(bay, 192, 182, `
        <!-- 대리석/원목 오브제 받침대 -->
        <rect x="-48" y="-18" width="96" height="18" rx="5" fill="#efe6d6"/>
        <rect x="-44" y="-22" width="88" height="5" rx="2" fill="url(#brass)"/>
        <!-- 유기적으로 갈라진 산호초 실루엣 -->
        <path d="M-10 -22 C-12 -52 -24 -64 -44 -78 C-56 -86 -62 -102 -54 -114 C-46 -122 -34 -114 -34 -102 C-34 -94 -26 -86 -16 -84 C-24 -106 -36 -126 -30 -144 C-24 -156 -10 -150 -10 -136 C-10 -122 -4 -112 2 -106 C2 -128 0 -150 10 -160 C20 -168 32 -156 26 -140 C22 -128 16 -116 14 -104 C28 -114 42 -130 54 -124 C64 -118 62 -100 48 -94 C36 -88 22 -82 14 -72 C28 -74 44 -72 52 -62 C58 -52 46 -40 34 -46 C22 -52 12 -50 10 -22 Z" fill="${a}"/>
        <!-- 산호 입체 명암 & 질감 도트 -->
        <g fill="#fff5e6" opacity=".35">
          <circle cx="-46" cy="-104" r="3"/><circle cx="-22" cy="-136" r="3.2"/><circle cx="16" cy="-148" r="3.4"/>
          <circle cx="48" cy="-112" r="3"/><circle cx="38" cy="-56" r="2.6"/><circle cx="0" cy="-78" r="3"/>
          <circle cx="-12" cy="-54" r="2.8"/><circle cx="8" cy="-42" r="2.6"/>
        </g>`, 64);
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
      const a = esc(item.accent || '#5d8072');
      return wrap(bay, 214, 158, `
        <path d="M-54 -48 C-86 -54 -90 -82 -78 -98" fill="none" stroke="${a}" stroke-width="14" stroke-linecap="round"/>
        <path d="M52 -84 Q92 -84 86 -50 T48 -24" fill="none" stroke="${a}" stroke-width="11" stroke-linecap="round"/>
        <ellipse cx="0" cy="-54" rx="58" ry="52" fill="${a}"/>
        <rect x="-32" y="-108" width="64" height="10" rx="5" fill="#466357"/>
        <circle cx="0" cy="-118" r="10" fill="url(#brass)"/>
        <rect x="-36" y="-8" width="72" height="8" rx="4" fill="#3a544a"/>`, 76);
    },

    matcha(bay, item) {
      const a = esc(item.accent || '#79a85d');
      return wrap(bay, 204, 148, `
        <path d="M-74 -72 H36 Q32 0 -19 0 Q-70 0 -74 -72 Z" fill="#2e3936"/>
        <ellipse cx="-19" cy="-72" rx="55" ry="11" fill="#3e4b47"/>
        <ellipse cx="-19" cy="-72" rx="46" ry="7.5" fill="${a}"/>
        <g transform="translate(56 0)">
          <rect x="-12" y="-104" width="24" height="44" rx="8" fill="#d9b97e"/>
          <path d="M-22 0 C-24 -36 -18 -56 -12 -64 H12 C18 -56 24 -36 22 0 Z" fill="#e8cf9b"/>
          <path d="M-14 -60 L-16 -4 M-6 -62 L-6 -2 M6 -62 L6 -2 M14 -60 L16 -4" stroke="#9e7f4a" stroke-width="2"/>
        </g>`, 82);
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
      const a = esc(item.accent || '#cf823a');
      return wrap(bay, 162, 146, `
        <path d="M-46 -104 H46 L40 0 H-40 Z" fill="#e5f2f7" fill-opacity=".22" stroke="#fff7e8" stroke-opacity=".46" stroke-width="2.4"/>
        <path d="M-41 -58 H41 L37 -12 H-37 Z" fill="${a}" opacity=".88"/>
        <rect x="-24" y="-54" width="26" height="24" rx="4" transform="rotate(-12 -11 -42)" fill="#fff8eb" opacity=".46"/>
        <rect x="4" y="-48" width="22" height="22" rx="4" transform="rotate(14 15 -37)" fill="#fff8eb" opacity=".38"/>
        <rect x="-38" y="-12" width="76" height="12" rx="2" fill="#fff" opacity=".18"/>`, 56);
    },

    cake(bay, item) {
      const a = esc(item.accent || '#d95d54');
      return wrap(bay, 206, 148, `
        <!-- 2.5D 도자기 디저트 접시 (바닥 밀착) -->
        <ellipse cx="0" cy="-7" rx="86" ry="12" fill="#d8cebc"/>
        <ellipse cx="0" cy="-11" rx="86" ry="13" fill="#f7f0e2"/>
        <ellipse cx="0" cy="-11" rx="64" ry="8.5" fill="#ebe0cc"/>
        <!-- 접시 위 접촉 그림자 -->
        <ellipse cx="2" cy="-12" rx="62" ry="7.5" fill="#5c4736" opacity=".18"/>
        <!-- 접시에 딱 밀착한 조각케이크 -->
        <path d="M-62 -12 H64 V-74 L-62 -46 Z" fill="#f6e6c6"/>
        <path d="M-62 -46 H64 V-36 H-62 Z" fill="#fff7ec"/>
        <path d="M-62 -28 H64 V-19 H-62 Z" fill="#fff7ec"/>
        <!-- 단면 속 딸기 조각 -->
        <ellipse cx="-24" cy="-41" rx="7" ry="4" fill="${a}" opacity=".85"/>
        <ellipse cx="14" cy="-41" rx="8" ry="4" fill="${a}" opacity=".85"/>
        <ellipse cx="44" cy="-41" rx="7" ry="4" fill="${a}" opacity=".85"/>
        <ellipse cx="-6" cy="-23.5" rx="7" ry="3.6" fill="${a}" opacity=".8"/>
        <ellipse cx="32" cy="-23.5" rx="7.5" ry="3.6" fill="${a}" opacity=".8"/>
        <!-- 윗면 크림 레이어 -->
        <path d="M-64 -46 L64 -74 L48 -87 L-64 -58 Z" fill="#fffbf2"/>
        <path d="M-64 -58 Q-36 -60 -12 -68 T48 -87" fill="none" stroke="#efe3cf" stroke-width="2"/>
        <!-- 생크림 휩 + 꼭대기 딸기 -->
        <ellipse cx="20" cy="-82" rx="18" ry="6.5" fill="#fffaf0"/>
        <path d="M8 -82 C6 -98 14 -108 20 -108 C26 -108 34 -98 32 -82 C26 -78 14 -78 8 -82 Z" fill="${a}"/>
        <path d="M20 -108 L13 -114 M20 -108 L27 -114 M20 -108 L20 -115" stroke="#4f7a56" stroke-width="2.8" stroke-linecap="round"/>`, 84);
    },

    croissant(bay, item) {
      const a = esc(item.accent || '#d9934c');
      return wrap(bay, 206, 122, `
        <!-- 2.5D 도자기 접시 (바닥 밀착) -->
        <ellipse cx="0" cy="-7" rx="86" ry="12" fill="#d8cebc"/>
        <ellipse cx="0" cy="-11" rx="86" ry="13" fill="#f7f0e2"/>
        <ellipse cx="0" cy="-11" rx="64" ry="8.5" fill="#ebe0cc"/>
        <!-- 접시 위 접촉 그림자 -->
        <ellipse cx="0" cy="-12" rx="64" ry="8" fill="#5c4026" opacity=".2"/>
        <!-- 접시에 딱 안착한 통통한 크루아상 -->
        <path d="M-68 -16 C-68 -56 -28 -76 0 -76 C28 -76 68 -56 68 -16 C56 -8 38 -12 24 -14 C8 -16 -8 -16 -24 -14 C-38 -12 -56 -8 -68 -16 Z" fill="${a}"/>
        <path d="M-46 -62 C-34 -74 -16 -80 0 -80 C16 -80 34 -74 46 -62 C38 -52 20 -46 0 -46 C-20 -46 -38 -52 -46 -62 Z" fill="#e5a25b" opacity=".55"/>
        <path d="M-24 -72 C-17 -50 -17 -28 -22 -14 M24 -72 C17 -50 17 -28 22 -14 M-46 -56 C-38 -40 -38 -24 -42 -12 M46 -56 C38 -40 38 -24 42 -12" fill="none" stroke="#8f5422" stroke-opacity=".46" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M-12 -64 Q0 -70 12 -64" fill="none" stroke="#fff3d6" stroke-opacity=".45" stroke-width="2.6" stroke-linecap="round"/>`, 84);
    },

    donut(bay, item) {
      const a = esc(item.accent || '#e08982');
      return wrap(bay, 204, 126, `
        <!-- 2.5D 도자기 접시 (바닥 밀착) -->
        <ellipse cx="0" cy="-7" rx="84" ry="12" fill="#d8cebc"/>
        <ellipse cx="0" cy="-11" rx="84" ry="13" fill="#f7f0e2"/>
        <ellipse cx="0" cy="-11" rx="64" ry="8.5" fill="#ebe0cc"/>
        <!-- 접시 위 접촉 그림자 -->
        <ellipse cx="0" cy="-13" rx="58" ry="10" fill="#5c4026" opacity=".2"/>
        <!-- 2.5D 눕혀 놓은 통통한 도넛 몸체 -->
        <ellipse cx="0" cy="-28" rx="58" ry="24" fill="#c78344"/>
        <ellipse cx="0" cy="-36" rx="58" ry="23" fill="#dfa05b"/>
        <!-- 윗면 물결 글레이즈 -->
        <path d="M-55 -37 C-55 -54 -28 -61 0 -61 C28 -61 55 -54 55 -37 C54 -28 45 -22 36 -25 C28 -28 22 -18 12 -20 C3 -22 -4 -17 -14 -20 C-24 -23 -30 -18 -40 -23 C-48 -27 -55 -31 -55 -37 Z" fill="${a}"/>
        <!-- 중앙 뚫린 입체 구멍 (안쪽 빵 벽면 + 아래 접시 보임) -->
        <ellipse cx="0" cy="-39" rx="18" ry="8" fill="#b87439"/>
        <ellipse cx="0" cy="-37" rx="14.5" ry="5.2" fill="#ebe0cc"/>
        <!-- 글레이즈 은은한 광택 & 알록달록 스프링클 -->
        <path d="M-38 -49 A42 15 0 0 1 -10 -56" fill="none" stroke="#fff8f0" stroke-opacity=".46" stroke-width="3" stroke-linecap="round"/>
        <g stroke-width="3.2" stroke-linecap="round">
          <path d="M-36 -38 L-28 -35" stroke="#fff8e0"/>
          <path d="M-24 -49 L-16 -47" stroke="#f7d56e"/>
          <path d="M12 -52 L20 -49" stroke="#fff8e0"/>
          <path d="M32 -43 L39 -39" stroke="#9ad1a6"/>
          <path d="M22 -30 L30 -28" stroke="#f7d56e"/>
          <path d="M-18 -27 L-10 -25" stroke="#9ad1a6"/>
          <path d="M-40 -30 L-33 -27" stroke="#fff8e0"/>
        </g>`, 82);
    },

    macaron(bay, item) {
      const a = esc(item.accent || '#e69b8c');
      return wrap(bay, 186, 134, `
        <!-- 2.5D 도자기 접시 (바닥 밀착) -->
        <ellipse cx="0" cy="-6" rx="74" ry="11" fill="#d8cebc"/>
        <ellipse cx="0" cy="-10" rx="74" ry="12" fill="#f7f0e2"/>
        <ellipse cx="0" cy="-10" rx="54" ry="7.5" fill="#ebe0cc"/>
        <!-- 1층 마카롱 (피스타치오 · 접시에 딱 안착) -->
        <ellipse cx="0" cy="-11" rx="46" ry="6" fill="#5c4736" opacity=".18"/>
        <g transform="translate(0 -11)">
          <rect x="-46" y="-10" width="92" height="10" rx="5" fill="#b7c9aa"/>
          <rect x="-43" y="-16" width="86" height="7" rx="3.5" fill="#fff7e6"/>
          <path d="M-46 -15 C-46 -25 -28 -28 0 -28 C28 -28 46 -25 46 -15 Z" fill="#ceddc2"/>
          <path d="M-30 -23 Q0 -26 24 -23" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>
        </g>
        <!-- 2층 마카롱 (포인트 컬러 · 1층 위에 밀착) -->
        <ellipse cx="-4" cy="-38" rx="42" ry="4.5" fill="#4f3b2c" opacity=".2"/>
        <g transform="translate(-4 -38)">
          <rect x="-43" y="-10" width="86" height="10" rx="5" fill="${a}"/>
          <rect x="-40" y="-16" width="80" height="7" rx="3.5" fill="#fff7e6"/>
          <path d="M-43 -15 C-43 -25 -26 -28 0 -28 C26 -28 43 -25 43 -15 Z" fill="${a}"/>
          <path d="M-28 -23 Q0 -26 22 -23" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="2" stroke-linecap="round"/>
        </g>
        <!-- 3층 마카롱 (레몬 크림 · 2층 위에 밀착) -->
        <ellipse cx="3" cy="-65" rx="39" ry="4.2" fill="#4f3b2c" opacity=".18"/>
        <g transform="translate(3 -65)">
          <rect x="-40" y="-10" width="80" height="10" rx="5" fill="#e2be6b"/>
          <rect x="-37" y="-16" width="74" height="7" rx="3.5" fill="#fff8eb"/>
          <path d="M-40 -15 C-40 -25 -24 -28 0 -28 C24 -28 40 -25 40 -15 Z" fill="#f3d689"/>
          <path d="M-24 -23 Q0 -26 18 -23" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="2" stroke-linecap="round"/>
        </g>`, 74);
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
      return wrap(bay, 178, 196, `
        <!-- 미니 기타 스탠드 (A-프레임 · 바닥 밀착) -->
        <path d="M-40 0 L-12 -82 H12 L40 0 M-32 -16 H32" fill="none" stroke="#26303b" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
        <g transform="translate(0 -6) rotate(7 0 -86)">
          <rect x="-8" y="-176" width="16" height="84" rx="3" fill="#4f3524"/>
          <rect x="-12" y="-184" width="24" height="22" rx="4" fill="#3a2619"/>
          <ellipse cx="0" cy="-76" rx="32" ry="26" fill="${a}"/>
          <ellipse cx="0" cy="-34" rx="42" ry="34" fill="${a}"/>
          <circle cx="0" cy="-64" r="14" fill="#291b12" stroke="#f2dec0" stroke-width="2"/>
          <rect x="-16" y="-34" width="32" height="7" rx="2" fill="#3a2619"/>
          <path d="M-4 -166 V-32 M0 -166 V-32 M4 -166 V-32" stroke="#f7edd8" stroke-opacity=".55" stroke-width="1"/>
        </g>
        <!-- 스탠드 앞쪽 고무 거치 턱 -->
        <rect x="-38" y="-14" width="14" height="8" rx="3" fill="#1b222b"/>
        <rect x="24" y="-14" width="14" height="8" rx="3" fill="#1b222b"/>`, 64);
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
      const a = esc(item.accent || '#7c5338');
      return wrap(bay, 158, 184, `
        <path d="M-52 0 L-26 -164 H26 L52 0 Z" fill="${a}"/>
        <path d="M-28 -24 L-16 -144 H16 L28 -24 Z" fill="#1e2730"/>
        <path d="M0 -34 L34 -138" stroke="url(#brass)" stroke-width="4" stroke-linecap="round"/>
        <rect x="14" y="-108" width="16" height="12" rx="2" transform="rotate(18 22 -102)" fill="url(#brass)"/>
        <rect x="-56" y="-14" width="112" height="14" rx="4" fill="#4f3322"/>`, 58);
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
      return wrap(bay, 180, 186, `
        <!-- 화이트 킹 -->
        <g transform="translate(-26 0)">
          <rect x="-26" y="-14" width="52" height="14" rx="5" fill="${a}"/>
          <path d="M-18 -14 C-16 -62 -10 -94 -12 -118 H12 C10 -94 16 -62 18 -14 Z" fill="${a}"/>
          <rect x="-18" y="-128" width="36" height="12" rx="4" fill="${a}"/>
          <path d="M0 -164 V-128 M-12 -150 H12" stroke="${a}" stroke-width="8" stroke-linecap="round"/>
          <path d="M-18 -14 H18" stroke="#c7b9a2" stroke-width="2"/>
        </g>
        <!-- 다크 슬레이트 폰 (어두운 책장에서도 또렷한 하이라이트 림) -->
        <g transform="translate(34 0)">
          <rect x="-22" y="-12" width="44" height="12" rx="4.5" fill="#3a4a5c" stroke="#fff4df" stroke-opacity=".22" stroke-width="1.2"/>
          <path d="M-14 -12 C-14 -50 -10 -78 -10 -96 H10 C10 -78 14 -50 14 -12 Z" fill="#3a4a5c" stroke="#fff4df" stroke-opacity=".2" stroke-width="1.2"/>
          <rect x="-14" y="-100" width="28" height="7" rx="3.5" fill="#4c6075"/>
          <circle cx="0" cy="-115" r="16" fill="#3a4a5c" stroke="#fff4df" stroke-opacity=".24" stroke-width="1.3"/>
          <circle cx="-5" cy="-120" r="4.5" fill="#fff8eb" opacity=".18"/>
        </g>`, 74);
    },

    dice(bay, item) {
      const a = esc(item.accent || '#c95c48');
      return wrap(bay, 206, 128, `
        <!-- 좌측 2.5D 입체 크림 주사위 (바닥 밀착) -->
        <g transform="translate(-38 0)">
          <path d="M-42 -62 L-24 -80 H34 L16 -62 Z" fill="#fffaf0"/>
          <path d="M16 -62 L34 -80 V-18 L16 0 Z" fill="#dcd0bc"/>
          <rect x="-42" y="-62" width="58" height="62" rx="6" fill="#f3e9d8"/>
          <ellipse cx="-4" cy="-71" rx="6.5" ry="3.2" fill="#232c36"/>
          <circle cx="-26" cy="-46" r="5.2" fill="#232c36"/><circle cx="0" cy="-46" r="5.2" fill="#232c36"/>
          <circle cx="-13" cy="-31" r="5.5" fill="${a}"/>
          <circle cx="-26" cy="-16" r="5.2" fill="#232c36"/><circle cx="0" cy="-16" r="5.2" fill="#232c36"/>
          <ellipse cx="25" cy="-54" rx="3" ry="5" fill="#3a4552"/><ellipse cx="25" cy="-28" rx="3" ry="5" fill="#3a4552"/>
        </g>
        <!-- 우측 2.5D 입체 포인트 주사위 (바닥 밀착) -->
        <g transform="translate(46 0)">
          <path d="M-34 -48 L-20 -62 H28 L14 -48 Z" fill="${a}" opacity=".9"/>
          <path d="M-34 -48 L-20 -62 H28 L14 -48 Z" fill="#fff" opacity=".16"/>
          <path d="M14 -48 L28 -62 V-14 L14 0 Z" fill="${a}"/>
          <path d="M14 -48 L28 -62 V-14 L14 0 Z" fill="#000" opacity=".24"/>
          <rect x="-34" y="-48" width="48" height="48" rx="5.5" fill="${a}"/>
          <ellipse cx="-10" cy="-55" rx="4.5" ry="2.2" fill="#faf2e2"/><ellipse cx="4" cy="-55" rx="4.5" ry="2.2" fill="#faf2e2"/>
          <circle cx="-21" cy="-35" r="4.4" fill="#faf2e2"/><circle cx="-10" cy="-24" r="4.4" fill="#faf2e2"/><circle cx="1" cy="-13" r="4.4" fill="#faf2e2"/>
          <ellipse cx="21" cy="-31" rx="2.6" ry="4.2" fill="#faf2e2"/>
        </g>`, 86);
    },

    telescope(bay, item) {
      const a = esc(item.accent || '#e5c07b');
      return wrap(bay, 212, 178, `
        <path d="M-4 -90 L-44 0 M-4 -90 L0 0 M-4 -90 L38 0" stroke="#4f3524" stroke-width="6.5" stroke-linecap="round"/>
        <g transform="translate(0 -104) rotate(-24)">
          <path d="M-76 -10 L66 -24 V24 L-76 10 Z" fill="url(#brass)"/>
          <rect x="64" y="-27" width="14" height="54" rx="4" fill="#232c36"/>
          <rect x="-86" y="-8" width="14" height="16" rx="3" fill="#232c36"/>
          <rect x="-12" y="-18" width="12" height="36" fill="${a}" opacity=".45"/>
        </g>`, 72);
    },

    compass(bay, item) {
      const a = esc(item.accent || '#cf5746');
      return wrap(bay, 188, 152, `
        <!-- 뒤로 열려 있는 황동 뚜껑 & 고리 -->
        <circle cx="0" cy="-132" r="10" fill="none" stroke="url(#brass)" stroke-width="4"/>
        <ellipse cx="0" cy="-84" rx="54" ry="42" fill="url(#brass)"/>
        <ellipse cx="0" cy="-84" rx="45" ry="34" fill="#9b7440" opacity=".45"/>
        <ellipse cx="-12" cy="-98" rx="18" ry="10" transform="rotate(-18 -12 -98)" fill="#fff4d8" opacity=".2"/>
        <!-- 힌지 연결부 -->
        <rect x="-16" y="-48" width="32" height="9" rx="3" fill="#8f6a38"/>
        <!-- 바닥에 안정적으로 놓인 2.5D 나침반 본체 -->
        <ellipse cx="0" cy="-18" rx="68" ry="20" fill="#8f6a38"/>
        <rect x="-68" y="-28" width="136" height="10" fill="url(#brass)"/>
        <ellipse cx="0" cy="-28" rx="68" ry="22" fill="url(#brass)"/>
        <ellipse cx="0" cy="-28" rx="56" ry="17" fill="#faf2e2"/>
        <!-- 2.5D 원근 방위 눈금 & 자침 -->
        <g transform="translate(0 -28) scale(1 0.32)">
          <circle r="48" fill="none" stroke="#c8b99f" stroke-width="2"/>
          <path d="M0 -46 V-34 M0 34 V46 M-46 0 H-34 M34 0 H46" stroke="#4f4338" stroke-width="4" stroke-linecap="round"/>
          <g transform="rotate(34)">
            <path d="M0 -40 L10 0 L0 8 L-10 0 Z" fill="${a}"/>
            <path d="M0 40 L10 0 L0 -8 L-10 0 Z" fill="#2c3a47"/>
          </g>
          <circle r="6" fill="url(#brass)"/>
        </g>`, 74);
    },

    /* ── 6. 인테리어 · 조명 (9종) ──────────────────────────────────────── */
    snowglobe(bay, item) {
      const a = esc(item.accent || '#5d86a6');
      return wrap(bay, 176, 178, `
        <circle cx="0" cy="-94" r="66" fill="${a}" fill-opacity=".35" stroke="#fff7e8" stroke-opacity=".5" stroke-width="2.4"/>
        <path d="M-50 -52 Q0 -64 50 -52 A66 66 0 0 1 -50 -52 Z" fill="#f5efe2"/>
        <path d="M-24 -56 L-12 -106 L0 -56 Z M4 -56 L18 -96 L32 -56 Z" fill="#3a6354"/>
        <g fill="#fff"><circle cx="-26" cy="-120" r="3"/><circle cx="14" cy="-128" r="2.6"/><circle cx="30" cy="-102" r="2.8"/><circle cx="-4" cy="-110" r="2.2"/></g>
        <path d="M-54 -34 H54 L62 0 H-62 Z" fill="#5e3f2b"/>
        <rect x="-56" y="-38" width="112" height="8" rx="3" fill="url(#brass)"/>`, 64);
    },

    moonlamp(bay, item) {
      const a = esc(item.accent || '#fae0a2');
      return wrap(bay, 174, 178, `
        <circle class="candle-halo" cx="0" cy="-96" r="82" fill="url(#lampHalo)"/>
        <path d="M-40 0 L-22 -42 M40 0 L22 -42 M-28 -16 H28" stroke="#6b4b35" stroke-width="8" stroke-linecap="round"/>
        <circle cx="0" cy="-96" r="60" fill="${a}"/>
        <circle cx="-18" cy="-112" r="12" fill="#d9b268" opacity=".32"/>
        <circle cx="22" cy="-84" r="16" fill="#d9b268" opacity=".28"/>
        <circle cx="-8" cy="-70" r="8" fill="#d9b268" opacity=".25"/>`, 60);
    },

    candlestick(bay, item) {
      const a = esc(item.accent || '#f5ebda');
      return wrap(bay, 146, 188, `
        <circle class="candle-halo" cx="0" cy="-152" r="38" fill="url(#lampHalo)"/>
        <path class="flame" d="M0 -138 C-8 -148 -7 -160 0 -168 C7 -160 8 -148 0 -138 Z" fill="#f7a44a"/>
        <path class="flame" d="M0 -142 C-4 -148 -3 -155 0 -160 C3 -155 4 -148 0 -142 Z" fill="#fff6cc"/>
        <rect x="-12" y="-138" width="24" height="72" rx="4" fill="${a}"/>
        <path d="M-28 -66 H28 Q20 -52 6 -52 V-14 Q28 -14 38 0 H-38 Q-28 -14 -6 -14 V-52 Q-20 -52 -28 -66 Z" fill="url(#brass)"/>`, 48);
    },

    diffuser(bay, item) {
      const a = esc(item.accent || '#c99b63');
      return wrap(bay, 168, 184, `
        <path d="M-4 -92 L-38 -168 M-1 -92 L-10 -174 M2 -92 L18 -172 M5 -92 L42 -162" stroke="#5e432c" stroke-width="3.2" stroke-linecap="round"/>
        <rect x="-16" y="-102" width="32" height="16" rx="4" fill="url(#brass)"/>
        <rect x="-38" y="-88" width="76" height="88" rx="18" fill="${a}" opacity=".88"/>
        <rect x="-24" y="-62" width="48" height="32" rx="3" fill="#faf2e2" opacity=".92"/>
        <path d="M-14 -48 H14 M-9 -40 H9" stroke="#5c4d40" stroke-width="2.2" stroke-linecap="round"/>`, 54);
    },

    incense(bay, item) {
      const a = esc(item.accent || '#7c593e');
      return wrap(bay, 218, 152, `
        <!-- 피어오르는 은은한 향 연기 -->
        <g class="steam" fill="none" stroke="#fffaf0" stroke-width="2.8" stroke-linecap="round">
          <path d="M56 -82 Q44 -104 58 -122 T52 -148"/>
          <path d="M62 -86 Q72 -106 60 -124 T66 -144" opacity=".65"/>
        </g>
        <!-- 인센스 스틱 & 잿불 -->
        <path d="M-46 -18 L54 -76" stroke="#634836" stroke-width="3.6" stroke-linecap="round"/>
        <circle cx="55" cy="-77" r="4.2" fill="#f07e4a"/>
        <circle cx="55" cy="-77" r="2" fill="#ffe29c"/>
        <!-- 황동 구슬 홀더 -->
        <circle cx="-48" cy="-17" r="7.5" fill="url(#brass)"/>
        <!-- 나뭇잎형 원목/세라믹 재받이 트레이 (2.5D 바닥 밀착) -->
        <path d="M-88 -16 Q-44 -4 0 -6 Q44 -4 88 -16 L78 0 H-78 Z" fill="${a}"/>
        <ellipse cx="0" cy="-15" rx="84" ry="8" fill="#5e402c" opacity=".45"/>
        <path d="M-76 -15 Q0 -8 76 -15" fill="none" stroke="#fff4df" stroke-opacity=".22" stroke-width="1.6"/>`, 86);
    },

    bust(bay, item) {
      const a = esc(item.accent || '#efe7d8');
      return wrap(bay, 166, 188, `
        <!-- 계단식 석고 받침대 -->
        <rect x="-42" y="-12" width="84" height="12" rx="3" fill="#cfc5b6"/>
        <rect x="-32" y="-24" width="64" height="12" rx="3" fill="#ded5c6"/>
        <rect x="-16" y="-32" width="32" height="8" rx="2" fill="#c7bdb0"/>
        <!-- 흉상 어깨 & 토가 드레이프 -->
        <path d="M-48 -32 C-48 -64 -26 -76 -14 -82 V-98 H14 V-82 C26 -76 48 -64 48 -32 Z" fill="${a}"/>
        <path d="M-38 -34 Q-8 -60 32 -46 M-28 -32 Q2 -50 38 -36" fill="none" stroke="#cdc3b4" stroke-width="3.2" stroke-linecap="round"/>
        <!-- 부드러운 조각 쉐이딩 얼굴 (우측 면 음영으로 우아한 입체감) -->
        <path d="M-13 -96 Q0 -88 13 -96 V-84 Q0 -78 -13 -84 Z" fill="#d5cbbd"/>
        <path d="M-23 -138 C-23 -162 23 -162 23 -138 C23 -116 14 -96 0 -94 C-14 -96 -23 -116 -23 -138 Z" fill="${a}"/>
        <path d="M0 -158 C16 -156 23 -146 23 -138 C23 -116 14 -96 0 -94 Z" fill="#d9cfc0" opacity=".48"/>
        <!-- 고전 컬 헤어 볼륨 -->
        <path d="M-28 -134 C-32 -156 -16 -170 0 -170 C16 -170 32 -156 28 -134 C20 -144 10 -148 0 -146 C-10 -148 -20 -144 -28 -134 Z" fill="#e2d9ca"/>
        <circle cx="-18" cy="-148" r="8" fill="#ddd4c5"/><circle cx="-4" cy="-156" r="9" fill="#e5ddd0"/><circle cx="12" cy="-152" r="9" fill="#d8cec0"/><circle cx="22" cy="-140" r="7" fill="#d4cabd"/>
        <!-- 은은한 콧대·눈썹 면 음영 -->
        <path d="M-12 -131 Q-6 -134 0 -131 Q6 -134 12 -131" fill="none" stroke="#c2b7a8" stroke-width="2" stroke-linecap="round"/>
        <path d="M0 -131 L2 -117 L-3 -116 Z" fill="#cfc5b6"/>`, 56);
    },

    mirror(bay, item) {
      const a = esc(item.accent || '#b58d54');
      return wrap(bay, 168, 184, `
        <rect x="-38" y="-8" width="76" height="8" rx="4" fill="url(#brass)"/>
        <path d="M-48 -104 V-32 Q-48 -8 -24 -8 H24 Q48 -8 48 -32 V-104" fill="none" stroke="${a}" stroke-width="5"/>
        <ellipse cx="0" cy="-98" rx="42" ry="62" fill="#c9dce3" stroke="url(#brass)" stroke-width="7"/>
        <path d="M-22 -144 L-6 -148 L-24 -64 L-36 -74 Z" fill="#fff" opacity=".38"/>`, 56);
    },

    armillary(bay, item) {
      const a = esc(item.accent || '#d9b36c');
      return wrap(bay, 178, 186, `
        <path d="M-38 0 Q-34 -14 -16 -16 H16 Q34 -14 38 0 Z" fill="url(#brass)"/>
        <rect x="-4" y="-42" width="8" height="28" fill="url(#brass)"/>
        <g transform="translate(0 -106)" fill="none" stroke="${a}" stroke-width="4.5">
          <circle r="60"/>
          <ellipse rx="60" ry="20" transform="rotate(-24)"/>
          <ellipse rx="24" ry="60" transform="rotate(18)"/>
          <path d="M-56 42 L56 -42" stroke-width="3"/>
          <circle r="11" fill="url(#brass)" stroke="none"/>
        </g>`, 58);
    },

    trophy(bay, item) {
      const a = esc(item.accent || '#e2bc6b');
      return wrap(bay, 174, 184, `
        <rect x="-40" y="-26" width="80" height="26" rx="4" fill="#4f3524"/>
        <rect x="-24" y="-17" width="48" height="10" rx="2" fill="url(#brass)"/>
        <rect x="-7" y="-64" width="14" height="38" fill="${a}"/>
        <path d="M-42 -152 H42 C42 -96 26 -64 0 -64 C-26 -64 -42 -96 -42 -152 Z" fill="${a}"/>
        <path d="M-42 -140 C-68 -140 -68 -100 -36 -96 M42 -140 C68 -140 68 -100 36 -96" fill="none" stroke="${a}" stroke-width="7" stroke-linecap="round"/>`, 58);
    },

    /* ── 7. 반려 · 컬렉션 (13종) ───────────────────────────────────────── */
    tuxedocat(bay, item) {
      const a = esc(item.accent || '#2b3440');
      return wrap(bay, 192, 172, `
        <!-- 부드럽게 말린 꼬리 (은은한 림 하이라이트로 배경과 구분) -->
        <path d="M40 -12 C70 -14 78 -52 54 -64" fill="none" stroke="${a}" stroke-width="13" stroke-linecap="round"/>
        <path d="M54 -64 C50 -66 47 -64 47 -60" fill="none" stroke="#f7f2e8" stroke-width="6" stroke-linecap="round"/>
        <!-- 몸통 & 흰 턱시도 앞가슴 -->
        <path d="M-46 0 C-50 -52 -32 -88 0 -88 C32 -88 50 -52 46 0 Z" fill="${a}" stroke="#fff4df" stroke-opacity=".14" stroke-width="1.2"/>
        <path d="M-18 -76 Q0 -62 18 -76 L24 -12 Q0 0 -24 -12 Z" fill="#f7f2e8"/>
        <!-- 빨간 나비넥타이 -->
        <path d="M-11 -76 L0 -71 L-11 -66 Z M11 -76 L0 -71 L11 -66 Z" fill="#c94c42"/>
        <circle cx="0" cy="-71" r="3" fill="#e06658"/>
        <!-- 흰 양말 앞발 -->
        <ellipse cx="-18" cy="-4" rx="11" ry="5.5" fill="#f7f2e8"/>
        <ellipse cx="18" cy="-4" rx="11" ry="5.5" fill="#f7f2e8"/>
        <!-- 얼굴 & 귀 (자연스러운 턱시도 V무늬 + 코/미소/수염) -->
        <g transform="translate(0 -106)">
          <path d="M-28 -10 L-32 -44 L-6 -24 Z M28 -10 L32 -44 L6 -24 Z" fill="${a}"/>
          <path d="M-24 -14 L-27 -35 L-11 -23 Z M24 -14 L27 -35 L11 -23 Z" fill="#d99a94" opacity=".6"/>
          <ellipse rx="35" ry="29" fill="${a}" stroke="#fff4df" stroke-opacity=".14" stroke-width="1.2"/>
          <path d="M-22 10 Q-12 2 0 -4 Q12 2 22 10 Q18 28 0 28 Q-18 28 -22 10 Z" fill="#f7f2e8"/>
          <circle cx="-13" cy="-4" r="4.5" fill="#e8c65e"/><circle cx="13" cy="-4" r="4.5" fill="#e8c65e"/>
          <circle cx="-13" cy="-4" r="2.2" fill="#14181e"/><circle cx="13" cy="-4" r="2.2" fill="#14181e"/>
          <circle cx="-14.2" cy="-5.2" r="1" fill="#fff"/><circle cx="11.8" cy="-5.2" r="1" fill="#fff"/>
          <path d="M-3 4 L0 7 L3 4 Z" fill="#d98982"/>
          <path d="M-6 10 Q0 14 6 10" fill="none" stroke="#363c44" stroke-width="2" stroke-linecap="round"/>
          <path d="M-24 6 L-36 4 M-24 12 L-36 14 M24 6 L36 4 M24 12 L36 14" stroke="#d9d2c5" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>
        </g>`, 66);
    },

    shiba(bay, item) {
      const a = esc(item.accent || '#d99552');
      return wrap(bay, 190, 170, `
        <!-- 동그랗게 말려 올라간 시바견 폭신한 꼬리 -->
        <path d="M36 -16 C64 -18 72 -52 50 -62 C36 -68 28 -52 38 -42 C46 -36 54 -44 48 -50" fill="none" stroke="${a}" stroke-width="15" stroke-linecap="round"/>
        <path d="M40 -42 C46 -36 54 -44 48 -50" fill="none" stroke="#fbf3e4" stroke-width="5" stroke-linecap="round" opacity=".6"/>
        <!-- 몸통 & 앞가슴 털 -->
        <path d="M-46 0 C-50 -52 -32 -86 0 -86 C32 -86 50 -52 46 0 Z" fill="${a}"/>
        <ellipse cx="0" cy="-32" rx="24" ry="30" fill="#fbf3e4"/>
        <!-- 빨간 반다나/목줄 -->
        <path d="M-26 -78 Q0 -68 26 -78" fill="none" stroke="#c94c42" stroke-width="7" stroke-linecap="round"/>
        <circle cx="0" cy="-70" r="4.5" fill="url(#brass)"/>
        <!-- 앞발 -->
        <ellipse cx="-18" cy="-4" rx="11" ry="5.5" fill="#fbf3e4"/>
        <ellipse cx="18" cy="-4" rx="11" ry="5.5" fill="#fbf3e4"/>
        <!-- 얼굴 & 귀 -->
        <g transform="translate(0 -106)">
          <path d="M-28 -12 L-34 -42 L-8 -26 Z M28 -12 L34 -42 L8 -26 Z" fill="${a}"/>
          <path d="M-24 -16 L-28 -34 L-12 -24 Z M24 -16 L28 -34 L12 -24 Z" fill="#f3c4b3"/>
          <ellipse rx="36" ry="30" fill="${a}"/>
          <ellipse cx="0" cy="10" rx="26" ry="18" fill="#fbf3e4"/>
          <circle cx="-13" cy="-2" r="3.6" fill="#231a14"/><circle cx="13" cy="-2" r="3.6" fill="#231a14"/>
          <circle cx="-14" cy="-11" r="3.2" fill="#fbf3e4"/><circle cx="14" cy="-11" r="3.2" fill="#fbf3e4"/>
          <ellipse cx="0" cy="6" rx="4.8" ry="3.4" fill="#231a14"/>
          <path d="M-5 12 Q0 16 5 12" fill="none" stroke="#231a14" stroke-width="2" stroke-linecap="round"/>
        </g>`, 68);
    },

    teddy(bay, item) {
      const a = esc(item.accent || '#a8764c');
      return wrap(bay, 182, 176, `
        <circle cx="-30" cy="-140" r="16" fill="${a}"/><circle cx="30" cy="-140" r="16" fill="${a}"/>
        <circle cx="-30" cy="-140" r="8" fill="#d9b491"/><circle cx="30" cy="-140" r="8" fill="#d9b491"/>
        <ellipse cx="0" cy="-48" rx="44" ry="48" fill="${a}"/>
        <ellipse cx="0" cy="-44" rx="24" ry="26" fill="#d9b491"/>
        <!-- 목 리본 -->
        <path d="M-18 -86 L0 -78 L-18 -70 Z M18 -86 L0 -78 L18 -70 Z" fill="#b84a3c"/>
        <circle cx="0" cy="-78" r="5" fill="#d45e4e"/>
        <!-- 팔 & 발바닥 패드 -->
        <ellipse cx="-42" cy="-54" rx="14" ry="20" transform="rotate(24 -42 -54)" fill="${a}"/>
        <ellipse cx="42" cy="-54" rx="14" ry="20" transform="rotate(-24 42 -54)" fill="${a}"/>
        <circle cx="-34" cy="-15" r="18" fill="${a}"/><circle cx="34" cy="-15" r="18" fill="${a}"/>
        <circle cx="-34" cy="-15" r="10" fill="#e5c8a8"/><circle cx="34" cy="-15" r="10" fill="#e5c8a8"/>
        <!-- 얼굴 -->
        <circle cx="0" cy="-112" r="36" fill="${a}"/>
        <ellipse cx="0" cy="-102" rx="17" ry="13" fill="#e8cca9"/>
        <circle cx="-13" cy="-116" r="3.8" fill="#231812"/><circle cx="13" cy="-116" r="3.8" fill="#231812"/>
        <circle cx="-14" cy="-117.2" r="1.2" fill="#fff"/><circle cx="12" cy="-117.2" r="1.2" fill="#fff"/>
        <circle cx="-22" cy="-106" r="4.5" fill="#e08f82" opacity=".38"/><circle cx="22" cy="-106" r="4.5" fill="#e08f82" opacity=".38"/>
        <ellipse cx="0" cy="-107" rx="5.5" ry="3.8" fill="#3a2518"/>
        <path d="M0 -103 V-98 M-5 -98 Q0 -94 5 -98" fill="none" stroke="#3a2518" stroke-width="2" stroke-linecap="round"/>`, 66);
    },

    rocketfig(bay, item) {
      const a = esc(item.accent || '#d95b3c');
      return wrap(bay, 166, 188, `
        <rect x="-36" y="-10" width="72" height="10" rx="5" fill="#293542"/>
        <path d="M-24 -28 L-48 0 H-18 Z M24 -28 L48 0 H18 Z" fill="${a}"/>
        <path d="M0 -168 C32 -130 34 -64 20 -22 H-20 C-34 -64 -32 -130 0 -168 Z" fill="#f5ede0"/>
        <path d="M0 -168 C14 -150 20 -132 24 -112 Q0 -122 -24 -112 C-20 -132 -14 -150 0 -168 Z" fill="${a}"/>
        <circle cx="0" cy="-84" r="14" fill="#1b344d" stroke="#cfdce0" stroke-width="3.5"/>`, 56);
    },

    astronaut(bay, item) {
      const a = esc(item.accent || '#e09a4c');
      return wrap(bay, 168, 184, `
        <!-- 등 뒤 생명유지 백팩 -->
        <rect x="-34" y="-98" width="68" height="52" rx="10" fill="#c7bfb0"/>
        <!-- 우주복 다리 & 부츠 -->
        <rect x="-24" y="-44" width="18" height="44" rx="8" fill="#e5dfd2"/>
        <rect x="6" y="-44" width="18" height="44" rx="8" fill="#e5dfd2"/>
        <rect x="-26" y="-12" width="22" height="12" rx="4" fill="#3a4552"/>
        <rect x="4" y="-12" width="22" height="12" rx="4" fill="#3a4552"/>
        <!-- 팔 & 장갑 -->
        <rect x="-42" y="-88" width="18" height="42" rx="9" transform="rotate(14 -33 -67)" fill="#e5dfd2"/>
        <rect x="24" y="-88" width="18" height="42" rx="9" transform="rotate(-14 33 -67)" fill="#e5dfd2"/>
        <!-- 우주복 몸통 & 컨트롤 팩 -->
        <rect x="-26" y="-96" width="52" height="58" rx="14" fill="#f3ede0"/>
        <rect x="-15" y="-82" width="30" height="22" rx="4" fill="#323d4a"/>
        <rect x="-10" y="-76" width="10" height="6" rx="1.5" fill="${a}"/>
        <circle cx="7" cy="-73" r="3" fill="#6fb892"/><circle cx="7" cy="-65" r="2.5" fill="#e06854"/>
        <!-- 헬멧 & 골드 반사 바이저 -->
        <circle cx="0" cy="-126" r="34" fill="#f7f2e6"/>
        <ellipse cx="0" cy="-124" rx="25" ry="19" fill="#233142" stroke="#c7bfb0" stroke-width="2.5"/>
        <ellipse cx="0" cy="-124" rx="22" ry="16" fill="${a}" opacity=".32"/>
        <path d="M-14 -132 Q-2 -139 10 -132" fill="none" stroke="#fff6e0" stroke-width="3.2" stroke-linecap="round" opacity=".82"/>`, 56);
    },

    matryoshka(bay, item) {
      const a = esc(item.accent || '#c94c42');
      return wrap(bay, 184, 180, `
        <!-- 큰 마트료시카 -->
        <g transform="translate(-22 0)">
          <path d="M-34 0 C-42 -36 -36 -74 -22 -92 C-30 -110 -24 -148 0 -148 C24 -148 30 -110 22 -92 C36 -74 42 -36 34 0 Z" fill="${a}"/>
          <!-- 꽃무늬 앞치마 -->
          <ellipse cx="0" cy="-48" rx="24" ry="30" fill="#f7ecd8"/>
          <circle cx="0" cy="-54" r="7" fill="#ebb446"/>
          <circle cx="-11" cy="-42" r="5" fill="${a}"/><circle cx="11" cy="-42" r="5" fill="${a}"/>
          <circle cx="0" cy="-34" r="4.5" fill="#4f7a6d"/>
          <!-- 스카프 매듭 & 얼굴 -->
          <path d="M-18 -92 Q0 -80 18 -92" fill="none" stroke="#f0c868" stroke-width="5" stroke-linecap="round"/>
          <circle cx="0" cy="-114" r="19" fill="#fae6cf"/>
          <path d="M-16 -122 Q0 -114 16 -122" fill="none" stroke="#5e3d28" stroke-width="4" stroke-linecap="round"/>
          <circle cx="-6" cy="-114" r="2.2" fill="#261c16"/><circle cx="6" cy="-114" r="2.2" fill="#261c16"/>
          <circle cx="-11" cy="-108" r="3.2" fill="#e68a80" opacity=".55"/><circle cx="11" cy="-108" r="3.2" fill="#e68a80" opacity=".55"/>
          <path d="M-3.5 -105 Q0 -102 3.5 -105" fill="none" stroke="#b84a42" stroke-width="1.8" stroke-linecap="round"/>
        </g>
        <!-- 작은 마트료시카 -->
        <g transform="translate(38 0) scale(.64)">
          <path d="M-34 0 C-42 -36 -36 -74 -22 -92 C-30 -110 -24 -148 0 -148 C24 -148 30 -110 22 -92 C36 -74 42 -36 34 0 Z" fill="#467064"/>
          <ellipse cx="0" cy="-48" rx="24" ry="30" fill="#f7ecd8"/>
          <circle cx="0" cy="-50" r="8" fill="#e6925c"/>
          <path d="M-18 -92 Q0 -80 18 -92" fill="none" stroke="#f0c868" stroke-width="5" stroke-linecap="round"/>
          <circle cx="0" cy="-114" r="19" fill="#fae6cf"/>
          <circle cx="-6" cy="-114" r="2.4" fill="#261c16"/><circle cx="6" cy="-114" r="2.4" fill="#261c16"/>
          <circle cx="-11" cy="-108" r="3.5" fill="#e68a80" opacity=".55"/><circle cx="11" cy="-108" r="3.5" fill="#e68a80" opacity=".55"/>
        </g>`, 68);
    },

    robot(bay, item) {
      const a = esc(item.accent || '#688ea3');
      return wrap(bay, 168, 182, `
        <path d="M0 -152 V-170" stroke="url(#brass)" stroke-width="4"/>
        <circle cx="0" cy="-174" r="6" fill="#e06854"/>
        <rect x="-24" y="-36" width="16" height="36" rx="5" fill="#465666"/>
        <rect x="8" y="-36" width="16" height="36" rx="5" fill="#465666"/>
        <rect x="-38" y="-96" width="76" height="64" rx="10" fill="${a}"/>
        <rect x="-22" y="-80" width="44" height="28" rx="4" fill="#232f3b"/>
        <circle cx="-10" cy="-66" r="4" fill="#e6b85c"/><circle cx="10" cy="-66" r="4" fill="#6fb892"/>
        <rect x="-34" y="-154" width="68" height="52" rx="12" fill="${a}"/>
        <circle cx="-14" cy="-130" r="8" fill="#fff5d6"/><circle cx="14" cy="-130" r="8" fill="#fff5d6"/>
        <circle cx="-14" cy="-130" r="3" fill="#1d2630"/><circle cx="14" cy="-130" r="3" fill="#1d2630"/>`, 56);
    },

    crane(bay, item) {
      const a = esc(item.accent || '#f2e6d0');
      return wrap(bay, 214, 152, `
        <!-- 입체 다면체 종이접기 학 (볼륨감 있는 몸통 + 펼친 양날개 + 우아한 목과 꼬리) -->
        <!-- 뒷날개 (안쪽 면) -->
        <path d="M-8 -44 L-66 -108 L18 -64 Z" fill="#dcd0ba"/>
        <!-- 꼬리 (오른쪽으로 우아하게 솟음) -->
        <path d="M18 -34 L76 -116 L38 -18 Z" fill="#e5d9c3"/>
        <path d="M18 -34 L76 -116 L28 -26 Z" fill="#cbbda4" opacity=".55"/>
        <!-- 목 & 머리·부리 (왼쪽으로 튼튼하고 균형 있게 솟음) -->
        <path d="M-34 -24 L-58 -116 L-42 -118 L-14 -36 Z" fill="#e8dcc6"/>
        <path d="M-58 -116 L-42 -118 L-76 -104 L-56 -100 Z" fill="${a}"/>
        <path d="M-58 -116 L-76 -104 L-56 -108 Z" fill="#d4c6ae"/>
        <!-- 볼륨감 있는 입체 다이아몬드 몸통 (바닥 y=0에 안정 착지) -->
        <path d="M-42 -22 L-4 -52 L40 -22 L0 0 Z" fill="${a}"/>
        <path d="M-42 -22 L0 0 L40 -22 L0 -18 Z" fill="#d1c2a9" opacity=".65"/>
        <path d="M-4 -52 L0 -18 L40 -22 Z" fill="#e6dac4" opacity=".6"/>
        <!-- 앞날개 (넓고 풍성하게 펼쳐진 메인 날개 + 접힌 능선 음영) -->
        <path d="M-10 -34 L82 -92 L36 -22 L0 -14 Z" fill="${a}"/>
        <path d="M-10 -34 L82 -92 L18 -30 Z" fill="#fffaf0" opacity=".48"/>
        <path d="M-10 -34 L18 -30 L0 -14 Z" fill="#d9cbb3" opacity=".4"/>`, 76);
    },

    paperboat(bay, item) {
      const a = esc(item.accent || '#f5ede0');
      return wrap(bay, 224, 134, `
        <!-- 정통 오리가미 종이배 (2.5D 입체 접기: 중앙 삼각 돛 + 양 끝 치솟은 선체 + 접힌 띠) -->
        <!-- 배 안쪽 어두운 속깊이 -->
        <path d="M-82 -44 L0 -54 L82 -44 L56 -22 H-56 Z" fill="#c7b9a2"/>
        <!-- 중앙 우뚝 솟은 삼각 돛 (좌 밝은 면 / 우 음영 면) -->
        <path d="M-44 -42 L0 -114 L0 -36 Z" fill="${a}"/>
        <path d="M0 -114 L44 -42 L0 -36 Z" fill="#e0d3bc"/>
        <!-- 좌/우 선체 끝단 (종이배 특유의 뾰족하게 들린 앞뒤 뱃머리) -->
        <path d="M-92 -52 L-54 -40 L-62 -2 Z" fill="#e8dcc7"/>
        <path d="M92 -52 L54 -40 L62 -2 Z" fill="#d6c8b0"/>
        <!-- 메인 전면 선체 (바닥 y=0 밀착) -->
        <path d="M-92 -52 L0 -32 L92 -52 L62 0 H-62 Z" fill="${a}"/>
        <!-- 선체 중앙 접힘선 & 하단 꺾임 음영 -->
        <path d="M0 -32 V0" stroke="#cbbda4" stroke-width="1.8" opacity=".65"/>
        <path d="M0 -32 L92 -52 L62 0 H0 Z" fill="#d8cab2" opacity=".38"/>
        <!-- 앞쪽 折り返し(접힌 띠) 하이라이트 -->
        <path d="M-92 -52 L0 -32 L92 -52" fill="none" stroke="#fffaf0" stroke-opacity=".75" stroke-width="2.2" stroke-linejoin="round"/>`, 88);
    },

    balloon(bay, item) {
      const a = esc(item.accent || '#d96c54');
      return wrap(bay, 174, 190, `
        <!-- 위커 바구니 & 황동 받침 -->
        <rect x="-22" y="-4" width="44" height="4" rx="2" fill="url(#brass)"/>
        <rect x="-18" y="-28" width="36" height="24" rx="4" fill="#8f623d"/>
        <path d="M-18 -20 H18 M-18 -12 H18 M-6 -28 V-4 M6 -28 V-4" stroke="#6b4526" stroke-width="1.6" opacity=".6"/>
        <!-- 버너 & 로프 4가닥 -->
        <path d="M-14 -28 L-18 -56 M-6 -28 L-8 -56 M6 -28 L8 -56 M14 -28 L18 -56" stroke="#c9b496" stroke-width="2"/>
        <rect x="-18" y="-58" width="36" height="5" rx="2" fill="url(#brass)"/>
        <!-- 풍성한 다색 패널 벌룬 -->
        <path d="M0 -176 C40 -176 58 -144 52 -106 C46 -76 24 -62 18 -56 H-18 C-24 -62 -46 -76 -52 -106 C-58 -144 -40 -176 0 -176 Z" fill="${a}"/>
        <path d="M0 -176 C24 -176 36 -144 32 -106 C28 -76 14 -62 10 -56 H-10 C-14 -62 -28 -76 -32 -106 C-36 -144 -24 -176 0 -176 Z" fill="#f5e6cc"/>
        <path d="M0 -176 C10 -176 14 -144 12 -106 C10 -76 5 -62 4 -56 H-4 C-5 -62 -10 -76 -12 -106 C-14 -144 -10 -176 0 -176 Z" fill="#4f748c"/>
        <!-- 앤티크 황동/로프 수평 띠 -->
        <path d="M-49 -124 Q0 -116 49 -124 M-46 -96 Q0 -88 46 -96" fill="none" stroke="#f5dfa8" stroke-opacity=".55" stroke-width="2.2"/>
        <circle cx="0" cy="-176" r="4" fill="url(#brass)"/>`, 54);
    },

    shipbottle(bay, item) {
      const a = esc(item.accent || '#4e7a96');
      return wrap(bay, 228, 136, `
        <!-- 원목 크래들 받침대 (바닥 밀착) -->
        <path d="M-64 0 L-58 -16 H-44 L-40 -10 H24 L28 -16 H42 L48 0 Z" fill="#5e3f2b"/>
        <!-- 유리병 본체 & 병목 & 코르크 -->
        <rect x="-88" y="-96" width="146" height="82" rx="30" fill="#d9f0f8" fill-opacity=".22" stroke="#fff7e8" stroke-opacity=".48" stroke-width="2.4"/>
        <rect x="58" y="-70" width="28" height="30" rx="4" fill="#d9f0f8" fill-opacity=".24" stroke="#fff7e8" stroke-opacity=".48" stroke-width="2.2"/>
        <rect x="82" y="-67" width="14" height="24" rx="3" fill="#a87c52"/>
        <!-- 병 속 물결치는 바다 -->
        <path d="M-80 -34 Q-54 -40 -28 -34 T24 -34 T50 -36 V-22 Q50 -16 34 -16 H-64 Q-80 -16 -80 -22 Z" fill="${a}" opacity=".75"/>
        <!-- 디테일 범선 선체 & 3개 돛대 + 바람 받은 볼록 돛 -->
        <path d="M-56 -38 L-44 -24 H20 L34 -40 L18 -34 H-42 Z" fill="#6b442b"/>
        <path d="M-42 -34 H22" stroke="#e5c387" stroke-width="2"/>
        <path d="M-34 -34 V-76 M-8 -34 V-84 M16 -34 V-72" stroke="#5c3a24" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M-34 -72 Q-18 -64 -20 -44 H-34 Z" fill="#faf2e2"/>
        <path d="M-8 -80 Q12 -70 8 -42 H-8 Z" fill="#fffaf0"/>
        <path d="M16 -68 Q30 -60 28 -44 H16 Z" fill="#f2e6d0"/>
        <path d="M-8 -84 L4 -81 L-8 -78 Z" fill="#cf5c48"/>
        <!-- 유리병 반사 광택 -->
        <path d="M-66 -84 H34" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>`, 90);
    },

    catpot(bay, item) {
      const a = esc(item.accent || '#5d8a69');
      return wrap(bay, 180, 176, `
        <!-- 화분 위 풍성한 다육/관엽 잎 -->
        <g transform="translate(0 -84)">
          <path d="M-8 0 C-34 -12 -46 -36 -38 -54 C-20 -46 -8 -28 -2 -6 Z" fill="#497356"/>
          <path d="M8 0 C34 -12 46 -36 38 -54 C20 -46 8 -28 2 -6 Z" fill="#497356"/>
          <path d="M-4 -4 C-20 -22 -24 -48 -12 -64 C-2 -48 2 -26 0 -4 Z" fill="${a}"/>
          <path d="M4 -4 C20 -22 24 -48 12 -64 C2 -48 -2 -26 0 -4 Z" fill="#73a37e"/>
          <path d="M0 -68 C10 -50 10 -24 0 -4 C-10 -24 -10 -50 0 -68 Z" fill="#82b38c"/>
        </g>
        <!-- 귀여운 세라믹 고양이 화분 (귀 + 핑크 안쪽 귀 + 볼터치 + 수염 + 작은 발) -->
        <rect x="-32" y="-6" width="14" height="6" rx="3" fill="#e5dac6"/>
        <rect x="18" y="-6" width="14" height="6" rx="3" fill="#e5dac6"/>
        <path d="M-38 -82 L-42 -106 L-18 -86 Z M38 -82 L42 -106 L18 -86 Z" fill="#f5ede0"/>
        <path d="M-34 -85 L-37 -98 L-23 -87 Z M34 -85 L37 -98 L23 -87 Z" fill="#e8b3ab"/>
        <rect x="-44" y="-88" width="88" height="84" rx="22" fill="#f5ede0"/>
        <circle cx="-17" cy="-50" r="3.6" fill="#2e241d"/><circle cx="17" cy="-50" r="3.6" fill="#2e241d"/>
        <circle cx="-25" cy="-42" r="4.5" fill="#e8a197" opacity=".48"/><circle cx="25" cy="-42" r="4.5" fill="#e8a197" opacity=".48"/>
        <path d="M-5 -43 Q0 -38 5 -43" fill="none" stroke="#2e241d" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M-32 -45 L-42 -47 M-32 -39 L-42 -38 M32 -45 L42 -47 M32 -39 L42 -38" stroke="#8f7e6c" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>`, 60);
    },

    musicbox(bay, item) {
      const a = esc(item.accent || '#7c5338');
      return wrap(bay, 206, 158, `
        <!-- 열린 원목 뚜껑 & 안쪽 빈티지 거울/벨벳 프레임 -->
        <path d="M-66 -76 L-78 -144 H54 L66 -76 Z" fill="#5e3e29" stroke="#fff4df" stroke-opacity=".18" stroke-width="1.2"/>
        <path d="M-58 -82 L-67 -136 H45 L56 -82 Z" fill="#d9eef5" fill-opacity=".22" stroke="url(#brass)" stroke-width="2"/>
        <path d="M-46 -132 L-28 -132 L-48 -86 L-56 -86 Z" fill="#fff" opacity=".16"/>
        <!-- 오르골 우드 본체 & 바닥 받침 -->
        <rect x="-66" y="-76" width="132" height="72" rx="6" fill="${a}" stroke="#fff4df" stroke-opacity=".16" stroke-width="1.2"/>
        <rect x="-58" y="-4" width="16" height="4" rx="2" fill="#472d1d"/>
        <rect x="42" y="-4" width="16" height="4" rx="2" fill="#472d1d"/>
        <!-- 내부 무브먼트 (황동 실린더 핀 + 강철 음판 빗) -->
        <rect x="-54" y="-66" width="108" height="36" rx="4" fill="#211711"/>
        <rect x="-46" y="-58" width="52" height="18" rx="8" fill="url(#brass)"/>
        <g fill="#5e4322" opacity=".65">
          <circle cx="-36" cy="-52" r="1.4"/><circle cx="-24" cy="-46" r="1.4"/><circle cx="-12" cy="-53" r="1.4"/><circle cx="-2" cy="-47" r="1.4"/>
        </g>
        <rect x="12" y="-58" width="34" height="18" rx="2" fill="#cfd6dc"/>
        <path d="M16 -58 V-40 M21 -58 V-40 M26 -58 V-40 M31 -58 V-40 M36 -58 V-40 M41 -58 V-40" stroke="#475361" stroke-width="1.4"/>
        <!-- 전면 황동 잠금장치 & 우측 태엽 손잡이 -->
        <rect x="-12" y="-22" width="24" height="8" rx="3" fill="url(#brass)"/>
        <path d="M66 -40 H86 V-56 H98" fill="none" stroke="url(#brass)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="98" cy="-56" r="4.5" fill="url(#brass)"/>`, 80);
    }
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
    { id: 'incense',     label: '인센스 홀더',     group: '인테리어',    accent: '#7c593e' },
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
    { id: 'musicbox',    label: '우드 오르골',     group: '반려 · 컬렉션', accent: '#7c5338' }
  ];

  window.STUDIO_EXTRA_OBJECTS = { BUILDERS, CATALOG };
})();
