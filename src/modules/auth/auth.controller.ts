import { Body, Controller, HttpException, HttpStatus, Post } from '@nestjs/common';
import { RegisterAuthDto } from './dto/login-auth.dto';
import { LoginAuthDto } from './dto/register-auth.dto';
import { AuthService } from './auth.service';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('auth')
@Controller('auth')
export class AuthController {

    constructor(private authService: AuthService) {}

    @Post('/register')
    registerUser(@Body() userObject: RegisterAuthDto) {
        return this.authService.funRegister(userObject);
    }

    @Post('/login')
    login(@Body() credenciales: LoginAuthDto) {
        return this.authService.login(credenciales);
    }

    @Post('/reset-password')
    resetPassword(@Body() body: { email: string; newPassword: string }) {
        if (!body?.email || !body?.newPassword || body.newPassword.length < 6) {
            throw new HttpException('Datos inválidos. La contraseña debe tener al menos 6 caracteres.', HttpStatus.BAD_REQUEST);
        }
        return this.authService.resetPassword(body.email, body.newPassword);
    }
}