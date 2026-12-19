# 바다에서 김치까지, 몇 번 만에 갈 수 있을까?

시작 단어에서 도착 단어까지, 뜻이 가까운 말을 밟고 건너가는 단어 게임입니다.

- 화면에는 지금 단어와 뜻이 가까운 이웃 단어 8개가 보입니다. 하나를 누르면(또는 숫자 키 1–8) 그 단어로 옮겨 갑니다.
- 적게 움직일수록 좋습니다. 되돌려도 이동 횟수는 줄지 않습니다.
- 도착 단어에 가까워질수록 배경이 따뜻해집니다.

## 실행

Node 22.12 이상이 필요합니다.

```sh
npm install
npm run dev      # 개발 서버
npm test         # 테스트
npm run build    # 타입 검사 후 dist/에 정적 파일 생성
npm run preview  # 빌드 결과 확인
```

`dist/`를 정적 호스팅에 올리면 됩니다. 올리기 전에 `src/config.ts`의 `SITE_URL`에 배포 주소를 적어야
공유 미리보기 이미지가 나옵니다.

## 설정과 생성 파일

- 게임 이름은 `src/config.ts`의 `NAME` 한 곳에서 정합니다. 비워 두면 화면에 제목을 표시하지 않습니다.
- `npm run data`: `words.txt`로 `public/neighbors.json`과 `public/puzzles.json`을 만듭니다. 처음 실행하면 임베딩 모델을 내려받습니다.
- `npm run fonts`: 실제로 쓰는 글자만 남긴 글꼴을 `src/fonts/`에 만듭니다. 단어, 화면 문구, 게임 이름을 바꾸면 다시 실행합니다.
  빠진 글자가 있으면 `npm test`가 실패합니다.
- `public/og.png`는 만들어 둔 그림입니다. 공유 문구를 바꾸면 따로 다시 만들어야 합니다.

## 데이터 출처

- 단어: 국립국어원 "한국어 학습용 어휘 목록"(공공누리 제1유형). 이 중 명사를 씁니다.
- 단어 사이의 거리:
  [paraphrase-multilingual-mpnet-base-v2](https://huggingface.co/sentence-transformers/paraphrase-multilingual-mpnet-base-v2)
  (Apache-2.0)의 ONNX 변환본 [Xenova/paraphrase-multilingual-mpnet-base-v2](https://huggingface.co/Xenova/paraphrase-multilingual-mpnet-base-v2)로
  계산한 임베딩 유사도입니다.

## 글꼴

둘 다 SIL Open Font License 1.1이고, 쓰는 글자만 남긴 서브셋을 포함합니다. 라이선스 전문은 `public/fonts/`에 있습니다.

- [고운바탕](https://github.com/yangheeryu/Gowun-Batang): 단어
- [Pretendard](https://github.com/orioncactus/pretendard): 숫자와 버튼. "Pretendard"는 예약 글꼴 이름이라 서브셋은 `Subsetsans`라는 이름을 씁니다.
