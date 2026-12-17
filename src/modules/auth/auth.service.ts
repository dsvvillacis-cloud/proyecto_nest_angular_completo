import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { LoginAuthDto } from './dto/register-auth.dto';
import { RegisterAuthDto } from './dto/login-auth.dto';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { Repository } from 'typeorm';
import { compare, hash } from 'bcrypt';

@Injectable()
export class AuthService {

    constructor(
        private jwtService: JwtService,
        @InjectRepository(User) private userRepository: Repository<User>
    ) {}

    async funRegister(objUser: RegisterAuthDto) {
        const { password, email, name } = objUser;

        const existe = await this.userRepository.findOneBy({ mail: email } as any);
        if (existe) {
            throw new HttpException('El correo ya está registrado', HttpStatus.CONFLICT);
        }

        const plainToHash = await hash(password!, 12);
        const nuevoUsuario = {
            name,
            mail: email,
            password: plainToHash
        };
        const guardado = await this.userRepository.save(nuevoUsuario as any);
        return {
            message: 'Usuario registrado correctamente',
            user: {
                id: guardado.id,
                name: guardado.name,
                email: (guardado as any).mail
            }
        };
    }

    async login(credenciales: LoginAuthDto) {
        const { email, password } = credenciales;
        const usuario = await this.userRepository.findOneBy({ mail: email } as any);

        if (!usuario) {
            throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
        }

        const verificarPass = await compare(password, usuario.password);
        if (!verificarPass) {
            throw new HttpException('Contraseña incorrecta', HttpStatus.UNAUTHORIZED);
        }

        const payload = { email: (usuario as any).mail, id: usuario.id };
        const token = this.jwtService.sign(payload);
        return {
            user: {
                id: usuario.id,
                name: usuario.name,
                email: (usuario as any).mail
            },
            token
        };
    }

    async resetPassword(email: string, newPassword: string) {
        const usuario = await this.userRepository.findOneBy({ mail: email } as any);

        if (!usuario) {
            throw new HttpException('No existe ninguna cuenta con ese correo electrónico', HttpStatus.NOT_FOUND);
        }

        usuario.password = await hash(newPassword, 12);
        await this.userRepository.save(usuario);

        return {
            message: 'Contraseña actualizada correctamente'
        };
    }
}