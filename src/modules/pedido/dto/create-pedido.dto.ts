import { IsArray, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class PedidoProductoItemDto {
  @IsInt()
  @IsNotEmpty()
  productoId: number;

  @IsNumber()
  @IsNotEmpty()
  cantidad: number;
}

export class CreatePedidoDto {
  @IsInt()
  @IsNotEmpty()
  clienteId: number;

  @IsString()
  @IsOptional()
  observaciones?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PedidoProductoItemDto)
  productos: PedidoProductoItemDto[];
}