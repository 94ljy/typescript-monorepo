# @94ljy/monorepo

TypeScript 기반의 모노레포 프로젝트입니다. 현재는 `libs/api-core` 라이브러리가 구현되어 있으며, 향후 실제 API 서버와 프론트엔드 애플리케이션을 `apps/` 디렉토리에 추가할 예정입니다.

## 📦 프로젝트 구조

```
monorepo/
├── apps/                    # 애플리케이션 (TODO)
│   ├── api-server/         # NestJS API 서버
│   └── frontend/           # 프론트엔드 애플리케이션
├── libs/                   # 공유 라이브러리
│   ├── api-core/          # 핵심 API 라이브러리
│   │   ├── prisma/        # 데이터베이스 스키마 및 마이그레이션
│   │   ├── src/           # 소스 코드
│   │   └── test/          # 테스트
│   └── shared/            # 공통 타입 및 유틸리티 (TODO)
├── package.json           # 루트 패키지 설정
├── pnpm-workspace.yaml    # PNPM 워크스페이스 설정
└── pnpm-lock.yaml        # 의존성 잠금 파일
```

## 🛠 기술 스택

- **패키지 매니저**: PNPM v10.14.0
- **런타임**: Node.js
- **언어**: TypeScript v5.7.3
- **프레임워크**: NestJS v11.0.1
- **데이터베이스**: SQLite (Prisma ORM)
- **인증**: bcrypt
- **테스팅**: Jest
- **린팅**: ESLint + Prettier

## 📚 라이브러리 설명

### @94ljy/api-core

핵심 API 기능을 제공하는 공유 라이브러리입니다.

**주요 기능:**

- 🔐 사용자 인증 시스템 (회원가입, 로그인)
- 🗄️ 데이터베이스 추상화 레이어
- 📊 도메인 서비스 계층

**데이터베이스 스키마:**

- `User`: 사용자 기본 정보 (id, name, 생성/수정 시간)
- `Auth`: 인증 정보 (email, password, 마지막 로그인 시간)

**아키텍처:**

```
src/
├── database/           # 데이터베이스 모듈 및 Prisma 클라이언트
├── domain/            # 도메인 계층
│   └── services/      # 비즈니스 로직 서비스
│       └── auth/      # 인증 관련 서비스
└── index.ts          # 라이브러리 진입점
```

## 🚀 시작하기

### 사전 요구사항

- Node.js (v18 이상 권장)
- PNPM v10.14.0

### 설치

```bash
# 의존성 설치
pnpm install

# 데이터베이스 마이그레이션
cd libs/api-core
pnpm prisma migrate dev
```

### 개발

```bash
# api-core 라이브러리 개발 모드
cd libs/api-core
pnpm start:dev

# 테스트 실행
pnpm test

# E2E 테스트
pnpm test:e2e

# 린팅
pnpm lint
```

## 🗄️ 데이터베이스

이 프로젝트는 Prisma ORM을 사용하여 SQLite 데이터베이스를 관리합니다.

### 마이그레이션 히스토리

- `20250823124159_init`: 초기 스키마 생성
- `20250824012614_add_unique_constraint_to_user_name`: User.name에 유니크 제약조건 추가
- `20250824013316_add_last_login_at`: Auth 테이블에 lastLoginAt 필드 추가

### 주요 명령어

```bash
cd libs/api-core

# 새 마이그레이션 생성
pnpm prisma migrate dev --name [migration_name]

# 데이터베이스 재설정
pnpm prisma migrate reset

# Prisma Studio 실행 (GUI)
pnpm prisma studio
```

## 🧪 테스트

```bash
cd libs/api-core

# 단위 테스트
pnpm test

# 테스트 감시 모드
pnpm test:watch

# 커버리지 리포트
pnpm test:cov

# E2E 테스트
pnpm test:e2e
```

## 📋 TODO

### libs/shared

- 프론트엔드와 백엔드에서 공통으로 사용되는 TypeScript 타입 정의
- API 요청/응답 인터페이스
- 공통 유틸리티 함수
- 상수 및 enum 정의
- 데이터 검증 스키마 (Zod, Yup 등)

### apps/api-server

- NestJS 기반 REST API 서버
- `@94ljy/api-core` 및 `@94ljy/shared` 라이브러리 사용
- JWT 인증 구현
- API 문서화 (Swagger)

### apps/frontend

- React/Next.js 또는 Vue.js 기반 프론트엔드
- `@94ljy/shared` 라이브러리를 통한 타입 안전성 확보
- 사용자 인터페이스
- API 서버와 연동

## 📞 연락처

프로젝트에 대한 질문이나 제안사항이 있으시면 이슈를 생성해 주세요.
