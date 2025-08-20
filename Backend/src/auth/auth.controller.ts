import { Body, Controller, Get, Param, Post, Req, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthDto, RegisterDto } from './authDto';
import { AuthInterceptor } from './auth.interceptor';
import { JwtAuthGuard } from '../guard/jwt-auth.guard';
import { RequestWithUser } from './jwt.strategy';
import { UsersService } from 'src/users/users.service';

@Controller('auth')
export class AuthController {
    constructor(
        private authService: AuthService,
        private usersService: UsersService) {}

    //une route pour se connecter
    //Retourne un token JWT
    @Post('login')
    @UseInterceptors(AuthInterceptor)
    async login(@Body() authDto: AuthDto) {
        return this.authService.login(authDto);
    }

    //une route pour s'inscrire 
    //Retourne un token JWT
    @Post('register')
    async register(@Body() registerDto: RegisterDto) {
        return this.authService.register(registerDto);
    }

    //une route pour verifier l'authorisation
    @UseGuards(JwtAuthGuard)
    @Get()
    async authenticateUser(@Req() req: RequestWithUser) {
        return await this.usersService.getUserById(req.user.userId);
    }

    // //déconnecter l'utilisateur
    // @UseGuards(JwtAuthGuard)
    // @Post('logout')
    // async logout(@Req() req: RequestWithUser) {
    //     return this.authService.logout(req.user.userId);
    // }
}
