# 휴대폰 견적 계산기 (Phone Quote Calculator)

모바일에 최적화된 쉽고 빠른 휴대폰 구매 견적 계산기입니다. 사용자가 단말기 가격, 공시지원금, 선택약정 할인, 할부 기간 등을 입력하면 실시간으로 월 납부 금액을 계산해줍니다.

## 주요 기능

- **실시간 계산**: 입력값이 변경될 때마다 즉시 월 납부 금액 반영
- **모바일 최적화**: 모바일 우선 디자인(Mobile-First UX) 적용
- **PWA 지원**: 홈 화면에 추가하여 앱처럼 사용 가능
- **천 단위 구분자**: 모든 숫자 입력 및 출력에 천 단위 구분자(,) 적용
- **다크 모드 지원**: 시스템 설정에 따른 깔끔한 UI

## 기술 스택

- **Framework**: React (Vite)
- **Styling**: Tailwind CSS
- **Animation**: Motion (Framer Motion)
- **Icons**: Lucide React

## 설치 및 실행 방법

1. 의존성 설치:
   ```bash
   npm install
   ```

2. 개발 서버 실행:
   ```bash
   npm run dev
   ```

3. 빌드:
   ```bash
   npm run build
   ```

## 프로젝트 구조

- `src/components`: 재사용 가능한 UI 컴포넌트
- `src/hooks`: 계산 로직 및 상태 관리 커스텀 훅
- `src/utils`: 숫자 포맷팅 등 유틸리티 함수
- `src/App.tsx`: 메인 애플리케이션 레이아웃 및 로직
