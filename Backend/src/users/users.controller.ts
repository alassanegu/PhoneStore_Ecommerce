import { Body, Controller, Delete, ForbiddenException, Get, Param, Post, UseInterceptors, Res, UploadedFile, Patch, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { join } from 'path';
import * as fs from 'fs';
import { FileInterceptor } from '@nestjs/platform-express';
import { UsersService } from './users.service';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UsersInterceptor } from './users.interceptor';
import { AuthDto } from 'src/auth/authDto';
import { JwtAuthGuard } from '../guard/jwt-auth.guard';
import { AdminGuard } from 'src/guard/admin.guard';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) {
        this.usersService = usersService;
    }
    // get all users
    @Get()
    @UseInterceptors(UsersInterceptor)
    async getUsers() {
        return this.usersService.getUsers();
    }
    // get user by id
    @Get(':id')
    async getUserById(@Param('id') id: string) {
        return this.usersService.getUserById(id);
    }
    // create user
    @Post('createUser')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @UseInterceptors(FileInterceptor('avatar'))
    async createUser(
        @Body() user: CreateUserDto,
        @UploadedFile() avatar?: Express.Multer.File
    ) {
        return this.usersService.createUser(user, avatar);
    }

    // get user by userName
    @Get(':userName')
    async getUserByUserName(@Param('userName') userName: string) {
        return this.usersService.getUserByUserName(userName);
    }

    @Delete(':id')
    @UseGuards(AdminGuard, JwtAuthGuard)
    async deleteUser(@Param('id') id: string) {
       throw new ForbiddenException('Suppression non autorisée');
    }

    // register user
    @Post('register')
    async register(@Body() authDto: AuthDto) {
        return this.usersService.register(authDto.email, authDto.userPassword);
    }

    @Patch('update/:id')
    @UseInterceptors(FileInterceptor('avatar'))
    @UseGuards(AdminGuard, JwtAuthGuard)
    async updateUser(
        @Param('id') id: string,
        @Body() updateData: UpdateUserDto,
        @UploadedFile() avatar?: Express.Multer.File
    ) {
        return this.usersService.updateUser(id, updateData, avatar);
    }

    @Delete('delete/:id')
    @UseGuards(AdminGuard, JwtAuthGuard)
    async deleteUserById(@Param('id') id: string) {
        const result = await this.usersService.deleteUserById(id);
        return { message: result, success: true };
    }

    @Get('images/:filename')
    async getUserImage(@Param('filename') filename: string, @Res() res: Response) {
        const imagePath = join(process.cwd(), 'public', 'images', 'users', filename);
        
        if (!fs.existsSync(imagePath)) {
            return res.status(404).json({ message: 'Image not found' });
        }
        
        return res.sendFile(imagePath);
    }
}
