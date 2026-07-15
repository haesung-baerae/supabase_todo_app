# TaskFlow (Supabase + Bolt Todo)

간단한 할 일 관리 앱입니다. Supabase를 백엔드로 사용하여 사용자 인증과 데이터(카테고리, 할 일)를 저장합니다. UI는 Tailwind CSS와 React + Vite로 구성되어 있으며, 파스텔톤 테마를 사용합니다.

## 주요 기능

- 이메일/비밀번호 로그인 및 회원가입
- 카테고리별 할 일 관리 (추가, 삭제)
- 할 일 추가, 완료 토글, 삭제
- 필터(전체 / 진행 중 / 완료) 및 카테고리 필터

## 기술 스택

- 프론트엔드: React, TypeScript, Vite
- 스타일링: Tailwind CSS
- 아이콘: lucide-react
- 백엔드/DB: Supabase (Postgres)
- 배포 빌드: Vite

## 프로젝트 구조

- `src/` - 애플리케이션 소스
  - `components/` - UI 컴포넌트
  - `context/` - 인증 컨텍스트
  - `lib/supabase.ts` - Supabase 초기화
- `supabase/migrations/` - DB 마이그레이션 SQL

## 환경 변수

프로젝트 루트에 `.env` 파일(또는 환경 변수)을 설정해야 합니다:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

(환경 변수 이름은 `src/lib/supabase.ts`에서 참조되는 이름과 일치해야 합니다.)

## 로컬 실행

의존성 설치:

```bash
npm install
```

개발 서버 실행:

```bash
npm run dev
```

프로덕션 빌드:

```bash
npm run build
```

배포용 미리보기:

```bash
npm run preview
```

## 데이터베이스 마이그레이션

`supabase/migrations/20260715053056_create_categories_and_todos.sql` 파일에 DB 스키마가 들어 있습니다. Supabase 프로젝트에 해당 SQL을 적용하세요.

## 기타

- Tailwind 색상 팔레트는 `tailwind.config.js`에서 파스텔톤으로 확장되어 있습니다.
- 문제가 있거나 기능을 추가하고 싶으면 이 저장소의 이슈를 열어주세요.

---

작성자: 프로젝트 자동 생성 README
