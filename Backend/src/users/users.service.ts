import { ForbiddenException, Injectable, BadRequestException } from '@nestjs/common';
import { User, UserRole } from './user.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { hash } from 'bcrypt';
import * as fs from 'fs';
import * as path from 'path';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
    constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>, // ✅ injection ici
  ) {}
    // get all users
    async getUsers() : Promise<User[]> {
        const users = await this.userRepository.find();
        return users;
    }
    // get user by id
    async getUserById(id: string) : Promise<User> {
        return await this.userRepository.findOne({
            where: {
                id: id
            }
        }) as User;
    }
    // get user by userName
    async getUserByUserName(userName: string) : Promise<User> {
        return await this.userRepository.findOneBy({
            ['userName']: userName
        }) as User;
    }
    // get user by email
    async getUserByEmail(email: string) : Promise<User> {
        return await this.userRepository.findOneBy({
            ['email']: email
        }) as User;
    }
    // create user
    async createUser(userData: CreateUserDto, avatar?: Express.Multer.File) : Promise<User> {
        // Créer une nouvelle entité User
        const newUser = new User();
        newUser.userName = userData.userName;
        newUser.email = userData.email;
        newUser.userPassword = await this.hashPassword(userData.userPassword);
        newUser.firstName = userData.firstName;
        newUser.lastName = userData.lastName;
        newUser.role = userData.role || UserRole.USER;
        newUser.createdAt = new Date();
        
        // Ajouter l'avatar si fourni
        if (avatar) {
            newUser.avatar = avatar.filename;
        }
        
        if (await this.existingUser(newUser.userName)) {
            throw new ForbiddenException("l'utilisateur existe deja");
        }
        try {
            const result = await this.userRepository.save(newUser);
            return result;
        } catch (error) {
            throw new ForbiddenException("create user failed : " + error);
        }
    }
    // check if user exists
    async existingUser(userName: string) : Promise<boolean> {
        const user = await this.getUserByEmail(userName);
        return user !== null;
    }
    // create user by userName and password
    async register(userName: string, userPassword: string) : Promise<User> {
        const newUser = new User();
        newUser.userName = userName;
        newUser.userPassword = userPassword;
        newUser.role = UserRole.USER;
        newUser.createdAt = new Date();
        return await this.createUser(newUser);
    }
    // hash password
    private async hashPassword(password: string) : Promise<string> {
        return await hash(password, 9);
    }
    // update user
    async updateUser(id: string, updateUserDto: UpdateUserDto, avatar?: Express.Multer.File) : Promise<User> {
        const existingUser = await this.getUserById(id);
        if (!existingUser) {
            throw new ForbiddenException("Utilisateur non trouvé");
        }
        if (updateUserDto.userPassword) {
          updateUserDto.userPassword = await bcrypt.hash(updateUserDto.userPassword, 10);
        }
        
        const updateUserData: any = { ...updateUserDto };
        
        // Gérer l'avatar
        if (avatar) {
            // Supprimer l'ancien avatar si il existe
            if (existingUser.avatar) {
                this.deleteAvatarFile(existingUser.avatar);
            }
            updateUserData.avatar = avatar.filename;
        }
        
        try {
            await this.userRepository.update(id, updateUserData);
            return await this.getUserById(id);
        } catch (error) {
            throw new Error("update user failed : " + error);
        }
    }
    // delete user by id
    async deleteUserById(id: string) : Promise<string> {
        const user = await this.getUserById(id);
        if (!user) {
            throw new ForbiddenException("Utilisateur non trouvé");
        }
        
        try {
            // Supprimer l'avatar associé si il existe
            if (user.avatar) {
                this.deleteAvatarFile(user.avatar);
            }
            
            // Supprimer l'utilisateur - les contraintes CASCADE devraient gérer les paniers
            await this.userRepository.delete(id);
            return "delete user with id : " + id;
        } catch (error) {
            console.error('Error deleting user:', error);
            if (error.message && error.message.includes('foreign key constraint')) {
                throw new BadRequestException("Cannot delete user due to existing dependencies. Please contact administrator.");
            }
            throw new BadRequestException("Cannot delete user due to existing dependencies");
        }
    }
    
    // Méthode privée pour supprimer un fichier avatar
    private deleteAvatarFile(filename: string): void {
        try {
            const filePath = path.join('./public/images/users', filename);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        } catch (error) {
            console.error('Erreur lors de la suppression de l\'avatar:', error);
        }
    }
}
