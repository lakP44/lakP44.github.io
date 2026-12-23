# lakp44.github.io

직접 만든 웹사이트와 기록을 전시하는 인터랙티브 작업실 포트폴리오입니다. 가운데 창문은 ORBITAL, 책장 위 오브젝트는 북리뷰 에디터 · Life Planner · 북스타그램 [@parallax.note](https://www.instagram.com/parallax.note/) · Book Capture로 이어집니다. 하늘과 방의 빛·시곗바늘은 접속한 시각을 따르며, 상단 버튼이나 스탠드를 눌러 시간대 분위기와 조명을 직접 전환할 수 있습니다.

https://lakp44.github.io/

## 화면 구조

- **PC(와이드 화면)**: 가운데 창문(`ORBITAL`)과 빌트인 월넛 책상(스탠드 · 중앙 SNS 스마트폰 `@parallax.note` · 머그 · 펜 트레이), 양옆 3단 건축 책장(행당 2슬롯, 한 페이지 최대 12개).
- **모바일·좁은 화면**: 상단 창문 + 슬림 월넛 책상 선반(`@parallax.note`) + 하단 `2×2` 갤러리 책장(프로젝트 3칸 + 인터랙티브 미니 스탠드 1칸).
- **실물 비율 자동 패킹 & 확장**:
  - `book`, `laptop` 같은 큰 오브젝트(`data-size="wide"`)는 선반 한 행 전체를 차지하고, `clock`, `camera`, `folio`, `vinyl`, `globe` 같은 아담한 오브젝트(`data-size="compact"`)는 한 행에 2개씩 나란히 배치됩니다.
  - 빈 칸은 스튜디오 장식 소품으로 자동 채워지며, 정원을 넘기면 하단 도크에 `‹ 01 / 02 ›` 페이지 전환이 자동으로 활성화됩니다.
  - 하단 `Selected Works` 아카이브는 실시간 검색(`/` 단축키)과 카테고리 필터를 지원합니다.

## 새 프로젝트 추가 (HTML 한 줄)

[index.html](index.html)의 `#sites` 안에 `<a>` 태그 한 줄만 추가하면 책장 오브젝트·명판·도크·페이지네이션·하단 카드가 자동으로 생성됩니다.

```html
<a id="my-project"
   href="/my-project/"
   data-object="laptop"
   data-accent="#73b3a8"
   data-category="Web Tool"
   data-desc="프로젝트 한 줄 설명">
  <strong>My Project</strong>
</a>
```

### 지원 오브젝트 프리셋 (`data-object`)

| 값 | 오브젝트 |
| --- | --- |
| `book` | 펼친 하드커버 책 + 책 더미 (페이지 넘김 애니메이션) |
| `clock` | 24시간 원형 스튜디오 시계 (실시간 시곗바늘·회전 애니메이션) |
| `phone` | 황동 거치대 위 스마트폰 + 폴라로이드 카드 (글래스 시머·하트 펄스) |
| `laptop` | 미니멀 스튜디오 랩톱 (`data-accent`로 화면 포인트 색 지정 가능) |
| `folio` | 린넨 포트폴리오 바인더 + 모노그래프 (생략 시 기본값) |
| `camera` | 클래식 레인지파인더 카메라 |
| `vinyl` | 아트 앨범 재킷 + 블랙 바이닐 레코드 |
| `globe` | 황동 스탠드 스튜디오 지구본 |

## 미리보기 쿼리 파라미터

- `?h=21` — 특정 시각(0~24)의 조명·하늘 색 미리보기
- `?page=2` — 책장 2페이지부터 바로 보기
- `?move=hover` — 마우스를 올릴 때만 움직임 / `?move=auto` — 기기 설정과 무관하게 자동 움직임

## 파일 구성

- `index.html`: 프로젝트 단일 데이터 소스(`#sites`), 헤더 컨트롤, Selected Works 아카이브
- `desk.js`: 건축적 책장·창문·책상 렌더링, 자동 칸 배정·페이지네이션, 8종 오브젝트 프리셋, 시간대별 테마
- `motion.js`: 로켓 발사, 책장 넘기기, 시계 한 바퀴, 스마트폰 시머 마이크로 인터랙션
- `style.css`: 시간대 적응형 디자인 토큰, 글래스모픽 헤더·도크, 아카이브 필터 및 반응형 스타일
- `fonts/`: Hahmlet · Manrope 로컬 서브셋 웹 글꼴 (`make-fonts.py`로 재생성 가능)
