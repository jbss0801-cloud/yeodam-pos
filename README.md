# YEODAM POS

혼술바 여담 간이 포스기. 손님별 주문을 쌓고 합계를 계산하고, 결제 완료와 영업일별 정산 내역을 관리합니다.

- `config.js` — Firebase 설정값과 근무자 공용 계정 이메일
- `firestore.rules` — Firestore 보안 규칙(콘솔에 붙여 넣기)
- `menu-seed.js` — 기본 메뉴판 49개

`config.js`의 `apiKey`가 비어 있으면 이 기기에만 저장되는 모드로 동작합니다.
