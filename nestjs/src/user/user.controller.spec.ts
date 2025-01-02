import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { User } from './entities/user.entity';
import { Response } from 'express';

describe('UserController', () => {
  let controller: UserController;
  let service: UserService;
  let mockResponse: Response;

  beforeEach(async () => {
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      render: jest.fn(),
    } as unknown as Response;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        {
          provide: UserService,
          useValue: {
            create: jest.fn(),
            readAllWithDetails: jest.fn(),
            readAllWithFilters: jest.fn(),
            read: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
            getUserAdvice: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<UserController>(UserController);
    service = module.get<UserService>(UserService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a user', async () => {
      const createUserDto = {
        name: 'Test User',
        phone: '1234567890',
        password: 'password',
        username: 'testuser',
        groupId: 1,
        campusId: 1,
        departmentId: 1,
        positionId: 1,
        enable: true,
      };
      const expectedUser = {
        id: 1,
        ...createUserDto,
        assignedAdvices: [],
        givenAdvices: [],
      };
      jest.spyOn(service, 'create').mockResolvedValue(expectedUser as User);
      await controller.create(createUserDto, mockResponse);
      expect(service.create).toHaveBeenCalledWith(
        createUserDto.name,
        createUserDto.phone,
        createUserDto.password,
        createUserDto.username,
        createUserDto.groupId,
        createUserDto.campusId,
        createUserDto.departmentId,
        createUserDto.positionId,
        createUserDto.enable,
      );
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith(expectedUser);
    });
  });

  describe('findAll', () => {
    it('should return an array of users', async () => {
      const users = [
        {
          id: 1,
          name: 'Test User 1',
          phone: '1234567890',
          password: 'password1',
          username: 'testuser1',
          groupId: 1,
          campusId: 1,
          departmentId: 1,
          positionId: 1,
          enable: true,
          assignedAdvices: [],
          givenAdvices: [],
        },
        {
          id: 2,
          name: 'Test User 2',
          phone: '0987654321',
          password: 'password2',
          username: 'testuser2',
          groupId: 1,
          campusId: 1,
          departmentId: 1,
          positionId: 1,
          enable: true,
          assignedAdvices: [],
          givenAdvices: [],
        },
      ];
      jest.spyOn(service, 'readAllWithDetails').mockResolvedValue(users);
      await controller.findAll(mockResponse);
      expect(service.readAllWithDetails).toHaveBeenCalled();
      expect(mockResponse.json).toHaveBeenCalledWith(users);
    });
  });

  describe('getOrderDoctors', () => {
    it('should return an array of order doctors', async () => {
      const doctors = [
        {
          id: 1,
          name: 'Doctor 1',
          phone: '1234567890',
          password: 'password1',
          username: 'doctor1',
          groupId: 1,
          campusId: 1,
          departmentId: 1,
          positionId: 2,
          enable: true,
          assignedAdvices: [],
          givenAdvices: [],
        },
      ];
      jest.spyOn(service, 'readAllWithFilters').mockResolvedValue(doctors);
      await controller.getOrderDoctors(mockResponse);
      expect(service.readAllWithFilters).toHaveBeenCalledWith(1, 2);
      expect(mockResponse.json).toHaveBeenCalledWith(doctors);
    });
  });

  describe('findOne', () => {
    it('should return a single user', async () => {
      const user = {
        id: 1,
        name: 'Test User',
        phone: '1234567890',
        password: 'password',
        username: 'testuser',
        groupId: 1,
        campusId: 1,
        departmentId: 1,
        positionId: 1,
        enable: true,
        assignedAdvices: [],
        givenAdvices: [],
      };
      jest.spyOn(service, 'read').mockResolvedValue(user);
      await controller.findOne('1', mockResponse);
      expect(service.read).toHaveBeenCalledWith(1);
      expect(mockResponse.json).toHaveBeenCalledWith(user);
    });

    it('should render AdviceList for doctors', async () => {
      const doctor = {
        id: 1,
        name: 'Doctor 1',
        phone: '1234567890',
        password: 'password1',
        username: 'doctor1',
        groupId: 1,
        campusId: 1,
        departmentId: 1,
        positionId: 2,
        enable: true,
        assignedAdvices: [],
        givenAdvices: [],
      };
      jest.spyOn(service, 'read').mockResolvedValue(doctor);
      await controller.findOne('1', mockResponse);
      expect(service.read).toHaveBeenCalledWith(1);
      expect(mockResponse.render).toHaveBeenCalledWith('AdviceList', { userID: 1, req: mockResponse.req });
    });

    it('should return 404 if user not found', async () => {
      jest.spyOn(service, 'read').mockResolvedValue(null);
      await controller.findOne('1', mockResponse);
      expect(service.read).toHaveBeenCalledWith(1);
      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'User not found' });
    });
  });

  describe('getUserAdvice', () => {
    it('should return an array of user advice', async () => {
      const userAdvices = [
        {
          id: 1,
          OrderID: 'order1',
          reviewId: 'review1',
          ReportURL: 'url1',
        },
      ];
      jest.spyOn(service, 'getUserAdvice').mockResolvedValue(userAdvices);
      await controller.getUserAdvice('1', mockResponse);
      expect(service.getUserAdvice).toHaveBeenCalledWith(1);
      expect(mockResponse.json).toHaveBeenCalledWith(userAdvices);
    });
  });

describe('update', () => {
  it('should update a user', async () => {
    const updateUserDto = {
      name: 'Updated User',
      phone: '0987654321',
      password: 'newpassword',
      username: 'updateduser',
      groupId: 2,
      campusId: 2,
      departmentId: 2,
      positionId: 2,
      enable: false,
    };
    const expectedUser = {
      id: 1,
      ...updateUserDto,
      assignedAdvices: [],
      givenAdvices: [],
    };
    jest.spyOn(service, 'update').mockResolvedValue(expectedUser as User);
    await controller.update('1', updateUserDto, mockResponse);
    expect(service.update).toHaveBeenCalledWith(
      1,
      updateUserDto.name,
      updateUserDto.phone,
      updateUserDto.password,
      updateUserDto.username,
      updateUserDto.groupId,
      updateUserDto.campusId,
      updateUserDto.departmentId,
      updateUserDto.positionId,
      updateUserDto.enable,
    );
    expect(mockResponse.json).toHaveBeenCalledWith(expectedUser);
  });
});

  describe('remove', () => {
    it('should remove a user', async () => {
      jest.spyOn(service, 'delete').mockResolvedValue();
      await controller.remove('1', mockResponse);
      expect(service.delete).toHaveBeenCalledWith(1);
      expect(mockResponse.json).toHaveBeenCalledWith({ id: 1 });
    });
  });

describe('enable', () => {
  it('should enable a user', async () => {
    const user = {
      id: 1,
      name: 'Test User',
      phone: '1234567890',
      password: 'password',
      username: 'testuser',
      groupId: 1,
      campusId: 1,
      departmentId: 1,
      positionId: 1,
      enable: true,
      assignedAdvices: [],
      givenAdvices: [],
    };
    jest.spyOn(service, 'update').mockResolvedValue(user as User);
    await controller.enable('1', mockResponse);
    expect(service.update).toHaveBeenCalledWith(
      1,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      true,
    );
    expect(mockResponse.json).toHaveBeenCalledWith(user);
  });
});

describe('disable', () => {
  it('should disable a user', async () => {
    const user = {
      id: 1,
      name: 'Test User',
      phone: '1234567890',
      password: 'password',
      username: 'testuser',
      groupId: 1,
      campusId: 1,
      departmentId: 1,
      positionId: 1,
      enable: false,
      assignedAdvices: [],
      givenAdvices: [],
    };
    jest.spyOn(service, 'update').mockResolvedValue(user as User);
    await controller.disable('1', mockResponse);
    expect(service.update).toHaveBeenCalledWith(
      1,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      false,
    );
    expect(mockResponse.json).toHaveBeenCalledWith(user);
  });
});
});
