import { PartialType } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";
import { LoginAuthDto } from "./register-auth.dto";
import { ApiProperty } from "@nestjs/swagger";

export class RegisterAuthDto extends PartialType(LoginAuthDto) {
    @ApiProperty({ description: 'Nombre de usuario', example: 'Dennis' })
    @IsNotEmpty()
    name!: string;
}