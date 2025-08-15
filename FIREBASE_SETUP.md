# Firebase 설정 가이드

## 1. Firebase Console에서 프로젝트 생성

1. [Firebase Console](https://console.firebase.google.com/) 접속
2. "프로젝트 만들기" 클릭
3. 프로젝트 이름 입력 (예: ai-book-maker)
4. Google Analytics 설정 (선택사항)

## 2. 웹 앱 추가

1. 프로젝트 개요 페이지에서 웹 아이콘 (</>) 클릭
2. 앱 닉네임 입력
3. Firebase SDK 추가 - 설정 정보 복사

## 3. Firestore Database 활성화

1. 좌측 메뉴에서 "Firestore Database" 클릭
2. "데이터베이스 만들기" 클릭
3. 보안 규칙 선택:
   - 개발용: "테스트 모드에서 시작"
   - 프로덕션용: "프로덕션 모드에서 시작"
4. 위치 선택 (asia-northeast3 - 서울 추천)

## 4. 보안 규칙 설정

Firestore Database > 규칙 탭에서:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 개발용 - 모든 읽기/쓰기 허용
    match /{document=**} {
      allow read, write: if true;
    }
    
    // 프로덕션용 (인증 추가 시)
    // match /books/{bookId} {
    //   allow read: if request.auth != null;
    //   allow write: if request.auth != null && request.auth.uid == resource.data.userId;
    // }
  }
}
```

## 5. Firebase 설정 정보 입력

`src/config/firebase.ts` 파일 수정:

```typescript
const firebaseConfig = {
  apiKey: "실제값입력",
  authDomain: "실제값입력",
  projectId: "실제값입력",
  storageBucket: "실제값입력",
  messagingSenderId: "실제값입력",
  appId: "실제값입력"
};
```

## 6. (선택) Authentication 설정

사용자 인증이 필요한 경우:

1. Authentication 메뉴 클릭
2. "시작하기" 클릭
3. 로그인 방법 선택 (Google, Email/Password 등)
4. 활성화

## 7. 환경변수로 관리 (보안)

`.env` 파일 생성:

```
EXPO_PUBLIC_FIREBASE_API_KEY=your-api-key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-auth-domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-storage-bucket
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
EXPO_PUBLIC_FIREBASE_APP_ID=your-app-id
```

`src/config/firebase.ts` 수정:

```typescript
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID
};
```

## 주의사항

- `.env` 파일은 `.gitignore`에 추가
- Firebase 설정 정보는 공개 저장소에 업로드하지 않기
- 프로덕션 환경에서는 보안 규칙 강화 필수