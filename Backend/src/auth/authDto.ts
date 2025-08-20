import { IsEmail, IsNotEmpty, IsString, MinLength, IsOptional } from "class-validator";


export class AuthDto {
    @IsNotEmpty(
        {
            message: 'L\'adresse e-mail ne peut pas être vide',
        }

    )
    @IsString()
    @IsEmail(
        {},
        {
            message: 'Vous devez fournir une adresse e-mail valide',
        }
    )
    email: string;
    
    @IsNotEmpty(
        {
            message: 'Le mot de passe ne peut pas être vide',
        }
    )
    @MinLength(6, {
        message: 'Le mot de passe doit contenir au moins 6 caractères',
    })
    userPassword: string;
}

export class RegisterDto extends AuthDto {
    @IsNotEmpty(
        {
            message: 'Le nom d\'utilisateur ne peut pas être vide',
        }

    )
    @IsString(
        {
            message: 'Le nom d\'utilisateur doit être une chaîne de caractères',
        }
    )
    userName: string;
    
    @IsOptional()
    @IsString(
        {
            message: 'Le rôle doit être une chaîne de caractères',
        }
    )
    role?: string;

}