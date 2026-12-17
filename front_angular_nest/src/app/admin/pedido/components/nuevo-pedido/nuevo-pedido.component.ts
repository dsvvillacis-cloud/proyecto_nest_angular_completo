import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ProductoService } from '../../../inventario/services/producto.service';
import { ClienteService } from '../../service/cliente.service';
import { PedidoService } from '../../service/pedido.service';
import { environment } from '../../../../../environments/environment.development';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-nuevo-pedido',
  templateUrl: './nuevo-pedido.component.html',
  styleUrl: './nuevo-pedido.component.css'
})
export class NuevoPedidoComponent implements OnInit {
  private productoService = inject(ProductoService);
  private clienteService = inject(ClienteService);
  private pedidoService = inject(PedidoService);

  urlServidor: string = environment.urlServidor;

  // Catálogo de productos (paginación y búsqueda)
  products: any[] = [];
  totalRecords: number = 0;
  loading: boolean = true;
  rows: number = 5;
  first: number = 0;
  buscarTexto: string = '';

  // Carrito de compras
  carrito: any[] = [];

  // Clientes
  clientes: any[] = [];
  clienteSeleccionado: any = null;
  visible_cliente: boolean = false;
  buscarClienteTexto: string = '';

  clienteForm = new FormGroup({
    nombre_completo: new FormControl('', [Validators.required]),
    dni: new FormControl('', [Validators.required]),
    telefono: new FormControl('')
  });

  ngOnInit(): void {
    this.getClientes();
  }

  loadProductos(event: any) {
    this.loading = true;
    const page = (event.first / event.rows) + 1;
    const limit = event.rows;
    this.first = event.first;
    this.rows = event.rows;
    this.getProductos(page, limit, this.buscarTexto);
  }

  getProductos(page: number = 1, limit: number = this.rows, q: string = this.buscarTexto) {
    this.loading = true;
    this.productoService.funListar(page, limit, q).subscribe({
      next: (res: any) => {
        this.products = res.data ? res.data : res;
        this.totalRecords = res.total ?? this.products.length;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error al listar productos:', err);
        this.loading = false;
      }
    });
  }

  buscar() {
    this.first = 0;
    this.getProductos(1, this.rows, this.buscarTexto.trim());
  }

  // Carrito
  addCarrito(prod: any) {
    const item = {
      producto_id: prod.id,
      nombre: prod.nombre,
      precio: Number(prod.precio),
      cantidad: 1,
      stock: prod.stock
    };

    const existe = this.carrito.find((p) => p.producto_id === prod.id);
    if (existe) {
      if (existe.cantidad < prod.stock) {
        existe.cantidad++;
      } else {
        Swal.fire('Stock insuficiente', `Solo hay ${prod.stock} unidades de ${prod.nombre}`, 'warning');
      }
    } else {
      this.carrito.push(item);
    }
  }

  quitarCarrito(index: number) {
    this.carrito.splice(index, 1);
  }

  calcularTotal(): number {
    return this.carrito.reduce((total, item) => total + (item.precio * item.cantidad), 0);
  }

  // Clientes
  getClientes() {
    this.clienteService.funListar().subscribe({
      next: (res: any) => {
        this.clientes = res.data ? res.data : res;
      },
      error: (err: any) => {
        console.error('Error al listar clientes:', err);
      }
    });
  }

  get clientesFiltrados(): any[] {
    const q = this.buscarClienteTexto.trim().toLowerCase();
    if (!q) return this.clientes;
    return this.clientes.filter((c) =>
      (c.nombre_completo || '').toLowerCase().includes(q) ||
      (c.dni || '').toLowerCase().includes(q)
    );
  }

  openDialogCliente() {
    this.clienteForm.reset({ nombre_completo: '', dni: '', telefono: '' });
    this.visible_cliente = true;
  }

  seleccionarCliente(cliente: any) {
    this.clienteSeleccionado = cliente;
    this.visible_cliente = false;
  }

  guardarCliente() {
    if (this.clienteForm.invalid) {
      Swal.fire('Atención', 'Completa nombre completo y DNI / Cédula', 'warning');
      return;
    }

    this.clienteService.funGuardar(this.clienteForm.value).subscribe({
      next: (res: any) => {
        this.getClientes();
        this.clienteSeleccionado = res;
        this.visible_cliente = false;
        Swal.fire('Registrado!', 'Cliente guardado y seleccionado', 'success');
      },
      error: (err: any) => {
        console.error('Error al guardar cliente:', err);
        Swal.fire('ERROR!', 'No se pudo registrar el cliente', 'error');
      }
    });
  }

  // Generar Pedido
  generarPedido() {
    if (!this.clienteSeleccionado) {
      Swal.fire('Atención', 'Debes seleccionar un cliente', 'warning');
      return;
    }
    if (this.carrito.length === 0) {
      Swal.fire('Atención', 'El carrito está vacío', 'warning');
      return;
    }

    const pedido = {
      clienteId: this.clienteSeleccionado.id,
      productos: this.carrito.map((item) => ({
        productoId: item.producto_id,
        cantidad: item.cantidad
      }))
    };

    this.pedidoService.funGuardar(pedido).subscribe({
      next: () => {
        this.carrito = [];
        this.clienteSeleccionado = null;
        this.getProductos(1, this.rows, this.buscarTexto);
        Swal.fire('¡Pedido registrado!', 'El pedido se generó correctamente', 'success');
      },
      error: (err: any) => {
        console.error('Error al generar pedido:', err);
        Swal.fire('ERROR!', 'No se pudo generar el pedido', 'error');
      }
    });
  }
}