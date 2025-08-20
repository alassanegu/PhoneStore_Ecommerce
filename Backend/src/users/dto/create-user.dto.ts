import { IsEmail, IsNotEmpty, IsString, IsOptional, IsEnum } from 'class-validator';
import { UserRole } from '../user.entity';

export class CreateUserDto {
    @IsNotEmpty({
        message: 'Le nom d\'utilisateur ne peut pas être vide'
    })
    @IsString({
        message: 'Le nom d\'utilisateur doit être une chaîne de caractères'
    })
    userName: string;

    @IsNotEmpty({
        message: 'L\'adresse e-mail ne peut pas être vide'
    })
    @IsEmail({}, {
        message: 'Vous devez fournir une adresse e-mail valide'
    })
    email: string;

    @IsNotEmpty({
        message: 'Le mot de passe ne peut pas être vide'
    })
    @IsString()
    userPassword: string;

    @IsOptional()
    @IsString()
    firstName?: string;

    @IsOptional()
    @IsString()
    lastName?: string;

    @IsOptional()
    @IsEnum(UserRole, {
        message: 'Le rôle doit être ROLE_USER ou ROLE_ADMIN'
    })
    role?: UserRole;
}