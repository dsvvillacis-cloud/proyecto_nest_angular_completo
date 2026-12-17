import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateClienteDto } from './dto/create-cliente.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';
import { Cliente } from './entities/cliente.entity';

@Injectable()
export class ClienteService {
  constructor(
    @InjectRepository(Cliente)
    private readonly clienteRepository: Repository<Cliente>,
  ) {}

  async create(createClienteDto: CreateClienteDto) {
    const nuevoCliente = this.clienteRepository.create(createClienteDto);
    return await this.clienteRepository.save(nuevoCliente);
  }

  async findAll() {
    return await this.clienteRepository.find({
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    return await this.clienteRepository.findOne({
      where: { id },
    });
  }

  async update(id: number, updateClienteDto: UpdateClienteDto) {
    return await this.clienteRepository.update(id, updateClienteDto);
  }

  async remove(id: number) {
    return await this.clienteRepository.delete(id);
  }
}