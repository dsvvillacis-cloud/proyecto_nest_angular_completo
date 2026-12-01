import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateProductoDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsNumber()
  @IsNotEmpty()
  precio: number;

  @IsNumber()
  @IsNotEmpty()
  stock: number;

  @IsString()
  @IsOptional()
  image?: string;

  @IsString()
  @IsOptional()
  descripción?: string;

  @IsBoolean()
  @IsOptional()
  estado?: boolean;

  @IsNumber()
  @IsNotEmpty()
  categoria_id: number;
}