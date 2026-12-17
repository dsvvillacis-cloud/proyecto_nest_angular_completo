import { Component, inject, OnInit } from '@angular/core';
import { PedidoService } from '../../service/pedido.service';

@Component({
  selector: 'app-lista-pedido',
  templateUrl: './lista-pedido.component.html',
  styleUrl: './lista-pedido.component.css'
})
export class ListaPedidoComponent implements OnInit {
  private pedidoService = inject(PedidoService);

  pedidos: any[] = [];
  loading: boolean = true;

  // Modal de detalle de pedido
  visible: boolean = false;
  detalle_pedido: any = null;

  ngOnInit(): void {
    this.getPedidos();
  }

  getPedidos() {
    this.loading = true;
    this.pedidoService.funListar().subscribe({
      next: (res: any) => {
        this.pedidos = res.data ? res.data : res;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error al listar pedidos:', err);
        this.loading = false;
      }
    });
  }

  showDialogPedido(pedido: any) {
    this.detalle_pedido = pedido;
    this.visible = true;
  }

  calcularTotalPedido(pedido: any): number {
    if (!pedido?.pedidoProducto) return 0;
    return pedido.pedidoProducto.reduce(
      (total: number, item: any) => total + (Number(item.producto?.precio || 0) * Number(item.cantidad || 0)),
      0
    );
  }
}