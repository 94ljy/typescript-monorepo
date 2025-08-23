import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../src/domain/services/auth/auth.service';
import { DatabaseModule } from '../src/database/database.module';
import { PrismaClient } from '../src/database/prisma';

interface UserData {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}

describe('AuthService Integration Tests', () => {
  let authService: AuthService;
  let prisma: PrismaClient;
  let module: TestingModule;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [DatabaseModule],
      providers: [AuthService],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    prisma = module.get<PrismaClient>(PrismaClient);
  });

  afterAll(async () => {
    await module.close();
  });

  beforeEach(async () => {
    // 각 테스트 전에 데이터베이스 정리
    await prisma.auth.deleteMany();
    await prisma.user.deleteMany();
  });

  describe('signup', () => {
    it('새로운 사용자를 성공적으로 생성해야 함', async () => {
      // Given
      const signupData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };

      // When
      const result = await authService.signup(signupData);

      // Then
      expect(result).toBeDefined();
      expect(result.name).toBe(signupData.name);
      expect(result.email).toBe(signupData.email);
      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeDefined();
      expect(result).not.toHaveProperty('password'); // 비밀번호는 응답에 포함되지 않아야 함

      // 데이터베이스에서 직접 확인
      const userInDb = await prisma.user.findUnique({
        where: { id: result.id },
        include: { auth: true },
      });

      expect(userInDb).toBeDefined();
      expect(userInDb!.name).toBe(signupData.name);
      expect(userInDb!.auth!.email).toBe(signupData.email);
      expect(userInDb!.auth!.password).not.toBe(signupData.password); // 해시되어야 함
    });

    it('동일한 이메일로 중복 가입 시 에러를 발생시켜야 함', async () => {
      // Given
      const signupData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };

      await authService.signup(signupData);

      // When & Then
      await expect(authService.signup(signupData)).rejects.toThrow(
        'Email already in use',
      );
    });

    it('동일한 이름으로 중복 가입 시 에러를 발생시켜야 함', async () => {
      // Given
      const firstUser = {
        name: 'Test User',
        email: 'test1@example.com',
        password: 'password123',
      };

      const secondUser = {
        name: 'Test User', // 동일한 이름
        email: 'test2@example.com',
        password: 'password456',
      };

      await authService.signup(firstUser);

      // When & Then
      await expect(authService.signup(secondUser)).rejects.toThrow(
        'Name already in use',
      );
    });

    it('유효하지 않은 이메일 형식으로 가입 시 처리되어야 함', async () => {
      // Given
      const signupData = {
        name: 'Test User',
        email: 'invalid-email',
        password: 'password123',
      };

      // When & Then
      // Prisma가 이메일 형식을 검증하지 않으므로, 이는 애플리케이션 레벨에서 처리되어야 함
      const result = await authService.signup(signupData);
      expect(result.email).toBe(signupData.email);
    });

    it('빈 필드가 있을 때의 동작을 확인해야 함', async () => {
      // Given
      const signupDataWithEmptyName = {
        name: '',
        email: 'test@example.com',
        password: 'password123',
      };

      const signupDataWithEmptyEmail = {
        name: 'Test User',
        email: '',
        password: 'password123',
      };

      // When & Then
      // 빈 이름으로 첫 번째 회원가입은 성공합니다
      const result1 = await authService.signup(signupDataWithEmptyName);
      expect(result1.name).toBe('');
      expect(result1.email).toBe('test@example.com');

      // 빈 이름으로 두 번째 회원가입 시도는 중복으로 인해 실패해야 합니다
      await expect(
        authService.signup({
          name: '',
          email: 'test2@example.com',
          password: 'password123',
        }),
      ).rejects.toThrow('Name already in use');

      // 빈 이메일은 가능합니다 (첫 번째)
      await expect(
        authService.signup(signupDataWithEmptyEmail),
      ).resolves.toBeDefined();

      // 빈 이메일로 두 번째 시도는 중복으로 실패해야 합니다
      await expect(
        authService.signup({
          name: 'Test User 2',
          email: '',
          password: 'password456',
        }),
      ).rejects.toThrow('Email already in use');

      // 빈 비밀번호는 bcrypt 해시가 가능하므로 성공합니다
      const result3 = await authService.signup({
        name: 'Test User 3',
        email: 'test3@example.com',
        password: '',
      });
      expect(result3.name).toBe('Test User 3');
    });
  });

  describe('login', () => {
    let testUser: UserData;

    beforeEach(async () => {
      // 테스트용 사용자 생성
      testUser = await authService.signup({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      });
    });

    it('올바른 자격 증명으로 로그인이 성공해야 함', async () => {
      // When
      const result = await authService.login('test@example.com', 'password123');

      // Then
      expect(result).toBeDefined();
      expect(result.id).toBe(testUser.id);
      expect(result.name).toBe(testUser.name);
      expect(result.email).toBe(testUser.email);
      expect(result.lastLoginAt).toBeInstanceOf(Date);
      expect(result).not.toHaveProperty('password'); // 비밀번호는 응답에 포함되지 않아야 함

      // 데이터베이스에서 lastLoginAt이 업데이트되었는지 확인
      const authInDb = await prisma.auth.findUnique({
        where: { email: 'test@example.com' },
      });
      expect(authInDb!.lastLoginAt).toBeDefined();
      expect(authInDb!.lastLoginAt).toBeInstanceOf(Date);
    });

    it('잘못된 비밀번호로 로그인 시 에러를 발생시켜야 함', async () => {
      // When & Then
      await expect(
        authService.login('test@example.com', 'wrongpassword'),
      ).rejects.toThrow('Invalid email or password');
    });

    it('존재하지 않는 이메일로 로그인 시 에러를 발생시켜야 함', async () => {
      // When & Then
      await expect(
        authService.login('nonexistent@example.com', 'password123'),
      ).rejects.toThrow('Invalid email or password');
    });

    it('빈 이메일로 로그인 시 에러를 발생시켜야 함', async () => {
      // When & Then
      await expect(authService.login('', 'password123')).rejects.toThrow(
        'Invalid email or password',
      );
    });

    it('빈 비밀번호로 로그인 시 에러를 발생시켜야 함', async () => {
      // When & Then
      await expect(authService.login('test@example.com', '')).rejects.toThrow(
        'Invalid email or password',
      );
    });

    it('연속된 로그인에서 lastLoginAt이 업데이트되어야 함', async () => {
      // Given
      const firstLogin = await authService.login(
        'test@example.com',
        'password123',
      );

      // 1초 대기하여 시간 차이를 만들기
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // When
      const secondLogin = await authService.login(
        'test@example.com',
        'password123',
      );

      // Then
      expect(secondLogin.lastLoginAt.getTime()).toBeGreaterThan(
        firstLogin.lastLoginAt.getTime(),
      );
    });
  });

  describe('전체 플로우 테스트', () => {
    it('회원가입 후 즉시 로그인이 가능해야 함', async () => {
      // Given
      const signupData = {
        name: 'Integration Test User',
        email: 'integration@example.com',
        password: 'testpassword',
      };

      // When
      const signupResult = await authService.signup(signupData);
      const loginResult = await authService.login(
        signupData.email,
        signupData.password,
      );

      // Then
      expect(signupResult).toBeDefined();
      expect(loginResult).toBeDefined();
      expect(signupResult.id).toBe(loginResult.id);
      expect(signupResult.name).toBe(loginResult.name);
      expect(signupResult.email).toBe(loginResult.email);
      expect(loginResult.lastLoginAt).toBeInstanceOf(Date);
    });

    it('여러 사용자가 동시에 가입할 수 있어야 함', async () => {
      // Given
      const users = [
        { name: 'User 1', email: 'user1@example.com', password: 'password1' },
        { name: 'User 2', email: 'user2@example.com', password: 'password2' },
        { name: 'User 3', email: 'user3@example.com', password: 'password3' },
      ];

      // When
      const signupPromises = users.map((user) => authService.signup(user));
      const results = await Promise.all(signupPromises);

      // Then
      expect(results).toHaveLength(3);
      results.forEach((result, index) => {
        expect(result.name).toBe(users[index].name);
        expect(result.email).toBe(users[index].email);
      });

      // 모든 사용자가 로그인할 수 있는지 확인
      const loginPromises = users.map((user) =>
        authService.login(user.email, user.password),
      );
      const loginResults = await Promise.all(loginPromises);

      loginResults.forEach((result, index) => {
        expect(result).toBeDefined();
        expect(result.email).toBe(users[index].email);
        expect(result.lastLoginAt).toBeInstanceOf(Date);
      });
    });
  });

  describe('데이터베이스 트랜잭션 테스트', () => {
    it('사용자 생성 중 에러 발생 시 롤백되어야 함', async () => {
      // Given
      const signupData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };

      // 먼저 정상적으로 사용자 생성
      await authService.signup(signupData);

      // When & Then
      // 동일한 이메일로 다시 가입 시도 (실패해야 함)
      await expect(
        authService.signup({
          name: 'Another User',
          email: 'test@example.com', // 중복 이메일
          password: 'anotherpassword',
        }),
      ).rejects.toThrow('Email already in use');

      // 데이터베이스에 원래 사용자만 있는지 확인
      const usersInDb = await prisma.user.findMany();
      const authsInDb = await prisma.auth.findMany();

      expect(usersInDb).toHaveLength(1);
      expect(authsInDb).toHaveLength(1);
      expect(usersInDb[0].name).toBe(signupData.name);
    });
  });
});
