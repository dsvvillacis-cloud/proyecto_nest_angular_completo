import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePedidoDto } from './dto/create-pedido.dto';
import { UpdatePedidoDto } from './dto/update-pedido.dto';
import { Pedido } from './entities/pedido.entity';
import { PedidoProducto } from './entities/pedidoproducto.entity';
import { Cliente } from '../cliente/entities/cliente.entity';
import { Producto } from '../producto/entities/producto.entity';

@Injectable()
export class PedidoService {
  constructor(
    @InjectRepository(Pedido)
    private readonly pedidoRepository: Repository<Pedido>,
    @InjectRepository(PedidoProducto)
    private readonly pedidoProductoRepository: Repository<PedidoProducto>,
    @InjectRepository(Cliente)
    private readonly clienteRepository: Repository<Cliente>,
    @InjectRepository(Producto)
    private readonly productoRepository: Repository<Producto>,
  ) {}

  async create(createPedidoDto: CreatePedidoDto) {
    const cliente = await this.clienteRepository.findOne({
      where: { id: createPedidoDto.clienteId },
    });
    if (!cliente) {
      throw new NotFoundException(`Cliente con id ${createPedidoDto.clienteId} no encontrado`);
    }

    const nuevoPedido = this.pedidoRepository.create({
      fecha: new Date().toISOString().split('T')[0],
      estado: 1,
      observaciones: createPedidoDto.observaciones ?? 'Sin observaciones',
      cliente,
    });

    const pedidoGuardado = await this.pedidoRepository.save(nuevoPedido);

    for (const item of createPedidoDto.productos) {
      const producto = await this.productoRepository.findOne({
        where: { id: item.productoId },
      });
      if (!producto) {
        continue;
      }

      const detalle = this.pedidoProductoRepository.create({
        cantidad: item.cantidad,
        pedido: pedidoGuardado,
        producto,
      });
      await this.pedidoProductoRepository.save(detalle);
    }

    return await this.pedidoRepository.findOne({
      where: { id: pedidoGuardado.id },
      relations: {
        cliente: true,
        pedidoProducto: {
          producto: true,
        },
      },
    });
  }

  async findAll() {
    return await this.pedidoRepository.find({
      relations: {
        cliente: true,
        pedidoProducto: {
          producto: true,
        },
      },
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    return await this.pedidoRepository.findOne({
      where: { id },
      relations: {
        cliente: true,
        pedidoProducto: {
          producto: true,
        },
      },
    });
  }

  async update(id: number, updatePedidoDto: UpdatePedidoDto) {
    return await this.pedidoRepository.update(id, updatePedidoDto as any);
  }

  async remove(id: number) {
    return await this.pedidoRepository.delete(id);
  }
}