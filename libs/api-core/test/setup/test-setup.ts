// 테스트 환경 변수 설정
process.env.DATABASE_URL = 'file:./test.db';

// Jest 타임아웃 설정
jest.setTimeout(30000);

// 글로벌 테스트 설정
beforeAll(async () => {
  // 테스트 시작 전 필요한 설정
});

afterAll(async () => {
  // 테스트 종료 후 정리
});
