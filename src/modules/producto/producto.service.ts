import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { Producto } from './entities/producto.entity';

@Injectable()
export class ProductoService {
  constructor(
    @InjectRepository(Producto)
    private readonly productoRepository: Repository<Producto>,
  ) {}

  queryBuilder(alias: string) {
    return this.productoRepository.createQueryBuilder(alias);
  }

  async create(createProductoDto: CreateProductoDto) {
    const nuevoProducto = this.productoRepository.create({
      nombre: createProductoDto.nombre,
      precio: createProductoDto.precio,
      stock: createProductoDto.stock,
      image: createProductoDto.image || 'sin-imagen.png',
      descripción: createProductoDto.descripción || '',
      estado: createProductoDto.estado ?? true,
      categoria: { id: createProductoDto.categoria_id } as any,
    });
    return await this.productoRepository.save(nuevoProducto);
  }

  async findAll() {
    return await this.productoRepository.find({
      relations: { categoria: true },
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    return await this.productoRepository.findOne({
      where: { id },
      relations: { categoria: true },
    });
  }

  async update(id: number, updateProductoDto: UpdateProductoDto) {
    const datosActualizar: any = { ...updateProductoDto };
    if (updateProductoDto.descripción !== undefined) {
      datosActualizar.descripción = updateProductoDto.descripción;
      delete datosActualizar.descripcion;
    }
    if (updateProductoDto.categoria_id) {
      datosActualizar.categoria = { id: updateProductoDto.categoria_id };
      delete datosActualizar.categoria_id;
    }
    return await this.productoRepository.update(id, datosActualizar);
  }

  async updateImage(id: number, filename: string) {
    return await this.productoRepository.update(id, { image: filename });
  }

  async remove(id: number) {
    return await this.productoRepository.delete(id);
  }
}