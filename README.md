# AI Book Maker Mobile

React Native + Expo + Firebase + Claude API를 사용한 전자책 제작 모바일 앱

## 주요 기능

- 📚 주제 입력 후 AI가 자동으로 목차 생성
- ✍️ 각 챕터별 AI 콘텐츠 생성
- ➕ 챕터별 분량 추가 기능
- 🎯 챕터별 커스텀 가이드 입력 가능
- 💾 Firebase를 통한 데이터 저장
- 📖 전자책 열람 및 관리

## 설치 및 실행

1. 의존성 설치
```bash
cd ai-book-maker-mobile
npm install
```

2. Firebase 설정
   - `src/config/firebase.ts` 파일에 Firebase 설정 정보 입력

3. Claude API 설정
   - `src/config/claude.ts` 파일에 Claude API 키 입력

4. 실행
```bash
# iOS
npm run ios

# Android
npm run android

# Web
npm run web
```

## 프로젝트 구조

```
src/
├── config/          # Firebase, Claude API 설정
├── navigation/      # 네비게이션 설정
├── screens/         # 화면 컴포넌트
│   ├── HomeScreen.tsx         # 메인 화면 (책 목록)
│   ├── CreateBookScreen.tsx   # 책 생성 (주제 입력, 목차 생성)
│   ├── EditChaptersScreen.tsx # 챕터 콘텐츠 생성/편집
│   └── BookDetailScreen.tsx   # 책 상세 보기
└── types/           # TypeScript 타입 정의
```

## 사용 방법

1. **새 책 만들기**
   - 홈 화면에서 "새 책 만들기" 버튼 클릭
   - 주제 입력 후 "목차 생성" 버튼 클릭
   - AI가 생성한 목차 확인 후 저장

2. **챕터 내용 생성**
   - 각 챕터에 선택적으로 가이드 입력
   - "텍스트 생성" 버튼으로 AI 콘텐츠 생성
   - "분량 추가" 버튼으로 추가 콘텐츠 생성

3. **책 보기**
   - 생성된 책을 챕터별로 열람
   - 이전/다음 버튼으로 챕터 이동