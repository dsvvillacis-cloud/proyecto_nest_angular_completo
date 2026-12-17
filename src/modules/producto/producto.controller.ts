import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Res,
  BadRequestException,
} from '@nestjs/common';
import { ProductoService } from './producto.service';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import type { Response } from 'express';

@ApiTags('producto')
@Controller('producto')
export class ProductoController {
  constructor(private readonly productoService: ProductoService) {}

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post()
  create(@Body() createProductoDto: CreateProductoDto) {
    return this.productoService.create(createProductoDto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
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

    if (q) {
      builder.where(
        'productos.nombre ILIKE :q OR productos.descripción ILIKE :q',
        { q: `%${q}%` },
      );
    }

    if (sort) {
      builder.orderBy('productos.precio', sort.toUpperCase() as 'ASC' | 'DESC');
    } else {
      builder.orderBy('productos.id', 'ASC');
    }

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

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get()
  findAll() {
    return this.productoService.findAll();
  }

  // Endpoint público para mostrar la imagen en el navegador con <img src="...">
  @Get('file/:img')
  getFile(@Param('img') img: string, @Res() res: Response) {
    return res.sendFile(img, { root: './files' });
  }

  // Subir y actualizar la imagen del producto (Clase 21)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post(':id/actualizar-imagen')
  @UseInterceptors(
    FileInterceptor('imagen', {
      storage: diskStorage({
        destination: './files',
        filename: (req, file, callback) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          callback(null, `${uniqueSuffix}${ext}`);
        },
      }),
    }),
  )
  async uploadImagen(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No se recibió ninguna imagen');
    }
    await this.productoService.updateImage(+id, file.filename);
    return {
      message: 'Imagen actualizada correctamente',
      image: file.filename,
    };
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productoService.findOne(+id);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateProductoDto: UpdateProductoDto) {
    return this.productoService.update(+id, updateProductoDto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productoService.remove(+id);
  }
}