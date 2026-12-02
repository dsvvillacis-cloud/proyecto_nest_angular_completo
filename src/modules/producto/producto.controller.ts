import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ProductoService } from './producto.service';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@ApiTags('producto')
@Controller('producto')
export class ProductoController {
  constructor(private readonly productoService: ProductoService) {}

  @Post()
  create(@Body() createProductoDto: CreateProductoDto) {
    return this.productoService.create(createProductoDto);
  }

  @Get('back')
  @ApiQuery({ name: 'q', required: false, description: 'Buscar por nombre o descripción' })
  @ApiQuery({ name: 'sort', required: false, description: 'Ordenar por precio: asc o desc' })
  @ApiQuery({ name: 'page', required: false, description: 'Número de página (por defecto 1)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Cantidad por página (por defecto 10)' })
  async backend(
    @Query('q') q?: string,
    @Query('sort') sort?: 'asc' | 'desc' | 'ASC' | 'DESC',
    @Query('page') pageParam?: string,
    @Query('limit') limitParam?: string,
  ) {
    const builder = this.productoService.queryBuilder('productos')
      .leftJoinAndSelect('productos.categoria', 'categoria');

    // 1. Filtro por nombre o descripción (?q=...)
    if (q) {
      builder.where(
        'productos.nombre ILIKE :q OR productos.descripción ILIKE :q',
        { q: `%${q}%` },
      );
    }

    // 2. Ordenación por precio (?sort=asc | desc)
    if (sort) {
      builder.orderBy('productos.precio', sort.toUpperCase() as 'ASC' | 'DESC');
    } else {
      builder.orderBy('productos.id', 'ASC');
    }

    // 3. Paginación (?page=1&limit=10)
    const page: number = parseInt(pageParam || '1', 10) || 1;
    const limit: number = parseInt(limitParam || '10', 10) || 10;

    builder.offset((page - 1) * limit).limit(limit);

    const total = await builder.getCount();

    return {
      data: await builder.getMany(),
      total,
      page,
      last_page: Math.ceil(total / limit),
    };
  }

  @Get()
  findAll() {
    return this.productoService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productoService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateProductoDto: UpdateProductoDto) {
    return this.productoService.update(+id, updateProductoDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productoService.remove(+id);
  }
}