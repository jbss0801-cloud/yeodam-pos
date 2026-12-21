// Firebase 웹 앱 설정값을 아래에 붙여 넣으세요.
// (Firebase 콘솔 > 프로젝트 설정 > 일반 > 내 앱 > SDK 설정 및 구성)
// 이 값들은 공개돼도 괜찮아요. 데이터 보호는 Firestore 보안 규칙이 합니다.
// apiKey가 비어 있으면 "이 기기에만 저장" 모드로 동작합니다.
export const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

// 근무자 공용 계정의 이메일. Authentication에서 만든 사용자와 같아야 합니다.
// 근무자는 이메일 없이 암호만 입력합니다.
export const STAFF_EMAIL = "staff@yeodam.example";
