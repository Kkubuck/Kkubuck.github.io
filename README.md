# kkubuck.github.io

<https://kkubuck.github.io>의 소스입니다. 논문과 프로젝트를 그림으로 보여 주는 한 페이지짜리 개인 사이트입니다.

- 색은 흑백만 씁니다. 예외는 첫 논문의 그림 하나로, 모델이 찾은 동물의 윤곽 안쪽에만 원래 색이 나옵니다.
- 그림은 모두 만질 수 있습니다. 돌리고, 밀고, 넘기고, 문지를 수 있습니다.
- 외부 패키지와 외부 요청이 없습니다. 빌드 도구, 3D 점묘 렌더러, 지문 시뮬레이션까지 이 저장소 안의 코드입니다.
- 왼쪽 아래 버튼 두 개로 흑백 테마와 움직임을 바꿉니다. 처음에는 방문자의 시스템 설정을 따르므로, 시스템에서 애니메이션을 꺼 둔 기기에서는 재생 버튼을 눌러야 모든 그림이 움직입니다.

## 실행

Node.js 22 이상이면 됩니다. 설치할 패키지는 없습니다.

```bash
npm run dev      # http://localhost:4173, 파일을 고치면 바로 새로고침됩니다
npm run verify   # 빌드한 뒤 링크, 이미지, 용량을 검사합니다
```

## 내용 고치기

글은 전부 `content/`에 있습니다. 여기만 고치면 화면이 바뀝니다.

| 파일 | 화면 |
|---|---|
| `profile.js` | 왼쪽 단의 이름과 링크, 맨 위 소개 |
| `papers.js` | Papers |
| `projects.js` | Projects |
| `publications.js` | More publications |
| `competitions.js` | Competitions, 순위와 팀 수로 작은 그래프도 그려집니다 |
| `career.js` | Experience, Education, Awards, Teaching, Skills |
| `credits.js` | 맨 아래 그림 출처 |

### 논문이나 프로젝트 추가

1. 그림을 WebP로 만들어 `site/assets/img/`에 넣습니다. 비율은 3:2, 너비는 1000 px 정도면 됩니다. 색은 화면에서 자동으로 흑백이 됩니다.
2. `papers.js`나 `projects.js`에 항목을 하나 더 씁니다. 그림 한 장이면 `plate: 'picture'`를 씁니다.

```js
{
  id: 'new-paper',
  plate: 'picture',
  image: 'new-paper',                 // site/assets/img/new-paper.webp
  alt: '그림 설명',
  caption: '그림 아래 한 줄',
  title: '...',
  authors: ['Jisang Lee', 'Haneol Jang*'],
  venue: '학회 약칭과 연도',
  venueFull: '학회나 저널의 전체 이름',
  text: '두 문장 설명',
  facts: [['지표', '우리 값', '비교 값']],   // 없으면 지웁니다
  links: [{ text: 'Paper', url: 'https://...' }],
  bibtex: `...`,                      // 없으면 지웁니다
}
```

움직이는 그림을 새로 만들려면 `site/plates.mjs`에 틀을, `site/client/`에 동작을 추가합니다. 자세한 내용은 [AGENTS.md](AGENTS.md)에 있습니다.

글꼴 파일에는 로마자, 기호와 이름 세 글자만 들어 있습니다. 다른 한글을 쓰면 그 부분은 시스템 글꼴로 나옵니다.

## 배포

`main`에 push하면 GitHub Actions가 `npm run verify`를 돌린 뒤 GitHub Pages에 올립니다. 검사에서 하나라도 걸리면 올라가지 않고, 이전 사이트가 그대로 남습니다.

## 폴더

```
content/        글과 숫자
site/
  pages.mjs     페이지 틀
  plates.mjs    그림 틀
  css/          스타일
  client/       그림의 동작 (WebGL2, SVG, CSS)
  data/         윤곽선 좌표
  assets/       이미지, 3D 점 데이터, 글꼴, 아이콘
engine/         빌드, 개발 서버, 검사
```

## 라이선스

코드는 MIT입니다. 글, 그림, 글꼴의 조건은 [LICENSE.txt](LICENSE.txt)에 적었습니다.
