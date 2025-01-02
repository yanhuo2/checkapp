import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(name: string, phone: string, password: string, username: string, groupId: number, campusId: number, departmentId: number, positionId: number, enable: boolean): Promise<User> {
    const user = this.usersRepository.create({ name, phone, password, username, groupId, campusId, departmentId, positionId, enable });
    return this.usersRepository.save(user);
  }

  async readAllWithDetails(): Promise<User[]> {
    return this.usersRepository.query(`
      SELECT u.ID, u.Name, u.Phone, u.Password, u.Username, u.GroupID, u.CampusID, u.DepartmentID, u.PositionID, u.Enable,
             g.Name AS GroupName, c.Name AS CampusName, d.Name AS DepartmentName, p.Name AS PositionName
      FROM User u
      LEFT JOIN Groups g ON u.GroupID = g.ID
      LEFT JOIN Campus c ON u.CampusID = c.ID
      LEFT JOIN Department d ON u.DepartmentID = d.ID
      LEFT JOIN Position p ON u.PositionID = p.ID
    `);
  }

  async readAllWithFilters(enable?: number, positionId?: number): Promise<User[]> {
    let query = `
      SELECT u.ID, u.Name, u.Phone, u.Password, u.Username, u.GroupID, u.CampusID, u.DepartmentID, u.PositionID, u.Enable,
             g.Name AS GroupName, c.Name AS CampusName, d.Name AS DepartmentName, p.Name AS PositionName
      FROM User u
      LEFT JOIN Groups g ON u.GroupID = g.ID
      LEFT JOIN Campus c ON u.CampusID = c.ID
      LEFT JOIN Department d ON u.DepartmentID = d.ID
      LEFT JOIN Position p ON u.PositionID = p.ID
      WHERE 1=1
    `;
    const values = [];

    if (enable !== undefined) {
      query += ' AND u.Enable = ?';
      values.push(enable);
    }

    if (positionId !== undefined) {
      query += ' AND u.PositionID = ?';
      values.push(positionId);
    }

    return this.usersRepository.query(query, values);
  }

  async read(id: number): Promise<User> {
    return this.usersRepository.findOneBy({ id });
  }

  async update(id: number, name?: string, phone?: string, password?: string, username?: string, groupId?: number, campusId?: number, departmentId?: number, positionId?: number, enable?: boolean): Promise<User> {
    const fields = [];
    const values = [];

    if (name !== undefined) {
      fields.push('Name = ?');
      values.push(name);
    }
    if (phone !== undefined) {
      fields.push('Phone = ?');
      values.push(phone);
    }
    if (password !== undefined) {
      fields.push('Password = ?');
      values.push(password);
    }
    if (username !== undefined) {
      fields.push('Username = ?');
      values.push(username);
    }
    if (groupId !== undefined) {
      fields.push('GroupID = ?');
      values.push(groupId);
    }
    if (campusId !== undefined) {
      fields.push('CampusID = ?');
      values.push(campusId);
    }
    if (departmentId !== undefined) {
      fields.push('DepartmentID = ?');
      values.push(departmentId);
    }
    if (positionId !== undefined) {
      fields.push('PositionID = ?');
      values.push(positionId);
    }
    if (enable !== undefined) {
      fields.push('Enable = ?');
      values.push(enable);
    }

    if (fields.length === 0) {
      return this.read(id);
    }

    const query = `UPDATE User SET ${fields.join(', ')} WHERE ID = ?`;
    values.push(id);

    await this.usersRepository.query(query, values);
    return this.read(id);
  }

  async delete(id: number): Promise<void> {
    await this.usersRepository.delete(id);
  }

  async getUserAdvice(userId: number): Promise<any[]> {
    return this.usersRepository.query(`
      SELECT a.*
      FROM Advice a
      WHERE a.Advice_User_ID = ?
    `, [userId]);
  }
}
