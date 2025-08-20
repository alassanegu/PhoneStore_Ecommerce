import { ForbiddenException, Injectable } from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import { AuthDto, RegisterDto } from './authDto';
import { compare, hash } from 'bcrypt';
import { User, UserRole } from 'src/users/user.entity';
import { JwtService } from '@nestjs/jwt';
import { UserPayload } from './jwt.strategy';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class AuthService {
    
    
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        private usersService: UsersService, 
        private jwtService: JwtService
    ) {}
    private authenticated: boolean = false;

    async login (authDto: AuthDto) {
        const { email, userPassword } = authDto;
        const existing = await this.usersService.getUserByEmail(email);
        if (!existing) {
            throw new ForbiddenException('Nom d\'utilisateur incorrect');
        }
        const isPasswordValid = await this.isPasswordValid(userPassword, existing.userPassword);
        if (!isPasswordValid) {
            throw new ForbiddenException('Mot de passe incorrect');
        }
        this.authenticated = true;
        return this.generateToken({
            userId: existing.id,
            username: existing.userName,
            role: existing.role,
        });
    }
    
    
    //une fonction pour s'inscrire
    async register(registerDto: RegisterDto) {
        const { userName, email, userPassword, role } = registerDto;
        const existingUser = await this.usersService.getUserByUserName(userName);
        if (existingUser) {
            throw new ForbiddenException('Nom d\'utilisateur existe déjà');
        }

        
        // Vérifier si le rôle fourni est ROLE_ADMIN, sinon utiliser ROLE_USER par défaut
        const userRole = role === 'ROLE_ADMIN' ? UserRole.ADMIN : UserRole.USER;
        
        //const newUser = await this.usersService.register(userName, userPassword);
        const newUser = await this.userRepository.save({
            userName,
            email,
            userPassword: await this.hashPassword(userPassword),
            role: userRole,
            createdAt: new Date()

        });

        return this.generateToken({
            userId: newUser.id,
            username: newUser.userName,
            role: newUser.role,
        });
    }
    private async hashPassword(userPassword: string): Promise<string> {
        return await hash(userPassword, 10);
    }
    //Une fonction pour verifier si le mot de passe est hasheé
    private async isPasswordValid(password: string, hash: string) : Promise<boolean> {
        return await compare(password, hash);
    }

    private generateToken(userPayload: UserPayload) {
        const payload: UserPayload = {
            userId: userPayload.userId,
            username: userPayload.username,
            role: userPayload.role
        };
        return {
            access_token: this.jwtService.sign(payload),
        };
    }

    // async logout(userId: string) {
    //     // Logique de déconnexion, par exemple, supprimer le token ou la session

    //     this.authenticated = false;
    //     return { message: 'Déconnexion réussie' };
    // }
    
    
}
