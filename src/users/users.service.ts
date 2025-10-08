import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { User } from './interfaces/user.interface';

const predefinedRoles = ['ADMIN', 'PERSONAL', 'VIEWER'];
const predefinedGroups = ['GROUP_1', 'GROUP_2'];

@Injectable()
export class UsersService {
  private users: User[] = [
    {
      id: 1,
      name: 'John Doe',
      roles: ['ADMIN', 'PERSONAL'],
      groups: ['GROUP_1', 'GROUP_2'],
    },
    {
      id: 2,
      name: 'Grabriel Monroe',
      roles: ['PERSONAL'],
      groups: ['GROUP_1', 'GROUP_2'],
    },
    { id: 3, name: 'Alex Xavier', roles: ['PERSONAL'], groups: ['GROUP_2'] },
    {
      id: 4,
      name: 'Jarvis Khan',
      roles: ['ADMIN', 'PERSONAL'],
      groups: ['GROUP_2'],
    },
    {
      id: 5,
      name: 'Martines Polok',
      roles: ['ADMIN', 'PERSONAL'],
      groups: ['GROUP_1'],
    },
    {
      id: 6,
      name: 'Gabriela Wozniak',
      roles: ['VIEWER', 'PERSONAL'],
      groups: ['GROUP_1'],
    },
  ];

  findAll() {
    return this.users;
  }

  findById(id: number): User {
    const user = this.users.find((u) => u.id === id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  create(userData: Omit<User, 'id'>): User {
    // Validation here could be done at DTO level, but double-check roles and groups
    if (!userData.name || userData.name.length > 100) {
      throw new BadRequestException(
        'Name is required and must be less than 100 characters',
      );
    }
    if (
      !userData.roles?.length ||
      !userData.roles.every((role) => predefinedRoles.includes(role))
    ) {
      throw new BadRequestException(
        'Roles must be one or more of the predefined roles',
      );
    }
    if (
      !userData.groups?.length ||
      !userData.groups.every((group) => predefinedGroups.includes(group))
    ) {
      throw new BadRequestException(
        'Groups must be one or more of the predefined groups',
      );
    }

    const newUser: User = {
      id: this.users.length ? Math.max(...this.users.map((u) => u.id)) + 1 : 1,
      ...userData,
    };

    this.users.push(newUser);
    return newUser;
  }

  update(id: number, partialData: Partial<Omit<User, 'id'>>): User {
    const user = this.findById(id);

    if (partialData.name !== undefined) {
      if (
        typeof partialData.name !== 'string' ||
        partialData.name.length > 100
      ) {
        throw new BadRequestException(
          'Name must be string and less than 100 characters',
        );
      }
      user.name = partialData.name;
    }

    if (partialData.roles !== undefined) {
      if (
        !partialData.roles.length ||
        !partialData.roles.every((role) => predefinedRoles.includes(role))
      ) {
        throw new BadRequestException(
          'Roles must be one or more of the predefined roles',
        );
      }
      user.roles = partialData.roles;
    }

    if (partialData.groups !== undefined) {
      if (
        !partialData.groups.length ||
        !partialData.groups.every((group) => predefinedGroups.includes(group))
      ) {
        throw new BadRequestException(
          'Groups must be one or more of the predefined groups',
        );
      }
      user.groups = partialData.groups;
    }

    return user;
  }

  remove(id: number) {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1) throw new NotFoundException('User not found');
    this.users.splice(index, 1);
  }

  getManagedUsers(id: number): User[] {
    const user = this.findById(id);
    if (!user.roles.includes('ADMIN')) return [];

    // Users that share groups with the admin user and are not themselves admins
    const managed = this.users.filter(
      (u) =>
        u.id !== id &&
        u.groups.some((g) => user.groups.includes(g)) &&
        !u.roles.includes('ADMIN'),
    );
    return managed;
  }
}
