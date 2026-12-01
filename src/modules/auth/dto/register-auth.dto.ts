import { IsEmail, IsNotEmpty, MaxLength, MinLength } from "class-validator";
import { User } from "../interfaces/user.interface";
import { ApiProperty } from "@nestjs/swagger";

export class LoginAuthDto implements User {

    @ApiProperty({ description: 'Correo electrónico', example: 'admin@gmail.com' })
    @IsNotEmpty()
    @IsEmail()
    email!: string;

    @ApiProperty({ description: 'Contraseña', example: '123456' })
    @MinLength(6)
    @MaxLength(25)
    @IsNotEmpty()
    password!: string;
}