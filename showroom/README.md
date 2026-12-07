# 3D 행거 쇼룸 — 영상 녹화용

밝은 모던 3D 행거 쇼룸을 **영상 캡처용**으로 다듬은 독립 페이지입니다.

- 주소: https://kimjingyun7.github.io/crush-mall-demo/showroom/
- 바로 녹화 모드로 열기: https://kimjingyun7.github.io/crush-mall-demo/showroom/?clean=1

## 사용법

| 하고 싶은 것 | 방법 |
| --- | --- |
| 옷 넘기기 | 마우스/손가락으로 좌우 드래그, 키보드 `←` `→` |
| 카테고리 | 상단 `전체 · 아우터 · 상의` 탭 (UI 보임 상태) |
| UI 모두 숨기고 녹화 | 우측 상단 `UI 숨김` 클릭 또는 `H` 키 |
| UI 다시 보기 | `H` 키, 또는 마우스를 움직여 나타난 `UI 보기` 클릭 |
| 화면 확대/축소 | 마우스 휠 |

`UI 숨김` 상태에서는 상단 탭·하단 상품 카드가 사라지고 3D 행거만 남습니다. 토글 버튼은 몇 초 뒤 아주 옅어지고, 마우스를 움직이면 다시 나타납니다.

## 구성

- `index.html` · `vitrine.css` · `vitrine.js` · `three.min.js` · `assets/` (누끼 webp 3종)
- 15벌 = 아우터 9 (베이지/블랙 누끼를 크림·모카·블러시·네이비·카키 등으로 틴트 변주) + 상의 6
- 벽면 간판·`CRUSH` 로고·`DEMO`/`WEBGL` 배지 없음

원본 시안은 `work/crush-3d-bright-demo/`, 이 페이지는 `work/crush-3d-video/`에서 만듭니다.
저장소 루트 `index.html`(행거 캐러셀 시안)은 그대로 둡니다.
