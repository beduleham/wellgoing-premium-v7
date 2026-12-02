# WELLGOING Design System 1.0.0

웰고잉 AI 케어의 시각 언어를 회사·제품 홈페이지에서 재사용할 수 있도록 정리한 디자인 시스템입니다. 별도 앱 저장소를 수정하거나 두 서비스가 패키지로 자동 동기화되도록 연결한 것은 아닙니다. 현재는 이 저장소의 국문·영문 홈페이지가 같은 자산을 공유합니다.

- 실제 가이드: `/design-system/`
- 기준: https://app.wellgoing.kr/ (2026-12-02 확인)
- 브랜드 원칙: 편안함, 명확함, 일관성
- 지원: 현대적 브라우저, 반응형 HTML/CSS, 프레임워크 독립

## 파일과 책임

| 파일 | 역할 |
| --- | --- |
| `tokens.json` | 공통 색·글꼴·간격·크기·모션의 원본 |
| `tokens.css` | JSON에서 생성한 CSS 변수. 직접 수정 금지 |
| `components.css` | 기본 스타일, 버튼·카드·배지·입력·탭·FAQ·다이얼로그 |
| `components.js` | 탭 키보드 이동과 native dialog 제어 |
| `assets/wellgoing-logo.png` | AI 케어 사이트의 원본 로고 |
| `index.html`, `guide.css` | 시각적 가이드와 상호작용 예제 |
| `templates/page.html` | 새 페이지 시작 템플릿 |
| `../website.css` | 홈페이지 메뉴·푸터·섹션 및 상세 페이지 배치 |
| `../_build/layout/` | 공통 header/footer와 동기화 스크립트 |

## 기준과 확장

AI 케어에서 확인한 Pretendard, 본문 `#1d1e28`, 주요 행동 `#20212b`, 강조 `#6a6cff`, 보조 설명 `#646b7d`, 밝은 배경 `#f7f8fa`, pill 버튼과 둥근 패널을 기준으로 사용합니다. 해당 페이지의 내부 코드를 그대로 배포하는 것이 아니라 공개된 시각적 특징을 공통 규칙으로 정리했습니다.

작은 보라색 문구에는 가독성을 위해 더 진한 `#5052ce`를 별도로 정의했습니다. 오류·성공·주의 색, 4px 간격 체계, 컴포넌트 API, 모바일 규칙, 키보드 동작은 홈페이지 재사용을 위해 확장한 기준입니다. 상태는 색만으로 표현하지 않고 문구·aria 상태를 병행합니다.

사진은 기존 제공된 제품·라이프스타일 자산을 유지합니다. 홈페이지는 제품과 AI를 함께 소개하고, AI 앱은 기록 업무에 집중하도록 정보 구조를 구분합니다. AI 예시 카드는 실제 서비스 캡처로 오인하지 않도록 예시임을 표시합니다.

## 사용하기

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css">
<link rel="stylesheet" href="/design-system/tokens.css">
<link rel="stylesheet" href="/design-system/components.css">
<!-- 홈페이지 배치가 필요할 때만 -->
<link rel="stylesheet" href="/website.css">
<script defer src="/design-system/components.js"></script>
```

CSS 순서는 토큰 → 공통 요소 → 페이지 배치입니다. 다른 프로젝트에서는 `design-system/`을 복사하고 경로를 배포 위치에 맞게 변경하세요. `components.css`는 전역 기본 스타일을 포함하므로 기존 앱에 추가할 때 스타일 충돌 검토가 필요합니다. Pretendard는 현재 CDN에서 로드하며 실패 시 시스템 글꼴로 대체됩니다.

## 컴포넌트 규칙

| 요소 | 클래스·동작 |
| --- | --- |
| 주요 버튼 | `.wg-button`, 한 행동 묶음에 하나 권장 |
| 보조 버튼 | `.wg-button.wg-button--secondary` |
| 작은 버튼 | `.wg-button--small`, 최소 높이 44px |
| 비활성 | 버튼에는 `disabled`. 링크 비활성 예제는 `aria-disabled`만으로 키보드 실행을 차단하지 않으므로 실제 사용 시 href 제거·tabindex 관리가 필요 |
| 카드 | `.wg-card`, 배경형 `.wg-card--soft`, 링크형 `.wg-card--interactive` |
| 배지 | `.wg-badge`, `--success`, `--neutral` |
| 입력창 | 연결된 label, 설명은 `aria-describedby`, 오류는 `aria-invalid=true`와 명시적 문구 |
| 탭 | `data-wg-tabs`, tablist/tab/tabpanel 역할, 고유 id/aria-controls. 방향키·Home·End 지원 |
| FAQ | `details.wg-faq > summary + p`, 기본 키보드 동작 사용 |
| 다이얼로그 | `dialog.wg-dialog`, 고유 id, aria-labelledby, opener의 data-wg-dialog. Esc 닫기·초점 복귀 |
| 아이콘 | 24px 선형 SVG, 장식은 aria-hidden, 의미가 있으면 텍스트 또는 접근 가능한 이름 |

화면 이동은 a, 동작은 button을 사용합니다. 카드 전체가 링크이면 안에 별도 링크나 버튼을 중첩하지 않습니다. 모든 버튼은 기본·hover·focus·disabled 상태를 구분합니다. 초점 테두리를 제거하지 마세요. 실제 동작 샘플은 `index.html`을 참조합니다.

## 글꼴·레이아웃

섹션 소개는 **제목 → 설명 → 관련 링크** 순서로 세로 배치하고 왼쪽 시작선을 맞춥니다. 설명을 제목 오른쪽으로 분리하지 않습니다. 독립된 사진 안내문은 사진 아래에 둡니다. 국문·영문과 모든 화면 폭에서 같은 규칙을 적용합니다.

본문 16px / 줄 간격 1.75, 보조 14px, H1 38–68px / 굵기650, H2 32–51px / 굵기600입니다. 제목은 반응형 clamp를 사용합니다. 최대 콘텐츠 폭은 1,216px, 기본 카드 간격은24px, 섹션 간격은72–128px입니다. 간격은 4px 배수를 우선 사용합니다.

공통 grid는760px 이하에서 한 열로 전환합니다. 홈페이지 메뉴·주요 양단 배치는850px 이하, 작은 모바일 보정은600px/360px 이하입니다. 320px 폭부터 가로 넘침과 버튼 접근을 확인합니다. 영문 문장은 한글보다 길어질 수 있으므로 고정 너비나 높이로 텍스트를 자르지 않습니다. `prefers-reduced-motion` 환경에서는 모션을 줄입니다.

로고는 https://app.wellgoing.kr/assets/wellgoing-logo.png 원본입니다. 비율과 색을 변형하지 않고 높이의 절반 이상 여백을 확보합니다. 브랜드 외 프로젝트에서의 사용 권한은 포함하지 않습니다.

## 변경·생성 순서

```sh
python _build/design-system/build.py
# header/footer를 바꾼 경우에만 실행 (루트 HTML을 갱신)
python _build/layout/sync.py
# 국문 수정 후 번역 사전 _build/i18n/en.json도 갱신
python _build/i18n/generate.py
python _build/i18n/check.py
python _build/design-system/check.py
```

Python3 + lxml, JavaScript 문법 확인용 Node가 필요합니다. 생성된 CSS와 en/ 파일을 함께 커밋합니다. Vercel은 저장소 루트를 그대로 제공합니다. 배포에 별도 빌드는 없습니다. 새 루트 HTML을 추가하면 i18n 생성 대상에도 포함되므로 번역·페이지 메타데이터를 함께 확인합니다.

- 공통 스타일을 바꾸려면 `tokens.json` 또는 `components.css`부터 수정합니다.
- 특정 페이지에만 필요한 배치는 `website.css`에서 관리합니다.
- 새로운 기능에 공통 요소가 필요하면 가이드에 예제와 키보드 동작을 먼저 추가합니다.
- 국문·영문 메인/상세, 모바일 메뉴, 제품 갤러리, 문의 방식, AI 링크를 점검합니다.
- 기존 legacy CSS는 이전 버전 참고용으로 남아 있지만 실제 HTML에서는 로드하지 않습니다. 다시 연결하지 마세요.

## 버전 관리

현재는 독립 npm 패키지나 Figma 라이브러리가 아니라 Git 저장소에서 관리하는 코드 기반 시스템입니다. `tokens.json` 버전과 CHANGELOG를 함께 갱신합니다. 작은 수정은 patch, 호환 가능한 요소 추가는 minor, 기존 클래스·토큰 삭제나 동작 변경은 major로 올립니다. 다른 서비스로 확장할 때는 해당 서비스에서 이 폴더를 도입하고 기존 요소를 단계적으로 치환해야 합니다. 운영 주체와 배포 주기가 분리되면 별도 공통 패키지로 이전합니다.

## Audit refinements

- Form controls use `--wg-color-input-border` for visible boundaries; decorative dividers keep `--wg-color-line`.
- Required/optional labels remain visible at 14px or larger. Inline errors use `aria-invalid` and linked descriptions.
- Mobile navigation scrolls within short viewports; Escape closes it and restores focus to the toggle.
- The smaller `assets/wellgoing-logo-web.png` is a scaled derivative; the original is retained.
- `site-enhancements.js` adds localized new-tab descriptions. Include it on website pages.
- Website spacing and inquiry state refinements live in `/refinements.css`.
