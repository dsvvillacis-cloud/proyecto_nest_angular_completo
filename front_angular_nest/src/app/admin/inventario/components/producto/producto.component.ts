import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ProductoService } from '../../services/producto.service';
import { CategoriaService } from '../../services/categoria.service';
import { environment } from '../../../../../environments/environment.development';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-producto',
  templateUrl: './producto.component.html',
  styleUrl: './producto.component.css'
})
export class ProductoComponent implements OnInit {
  private productoService = inject(ProductoService);
  private categoriaService = inject(CategoriaService);

  urlServidor: string = environment.urlServidor;

  products: any[] = [];
  categorias: any[] = [];
  productDialog: boolean = false;
  producto_id: number = -1;

  // Paginación y búsqueda (Clase 20)
  totalRecords: number = 0;
  loading: boolean = true;
  rows: number = 10;
  first: number = 0;
  buscarTexto: string = '';

  // Modal de subida de imagen (Clase 20 y 21)
  visible_imagen: boolean = false;
  producto_imagen_seleccionado: any = null;
  imagenPreview: string | ArrayBuffer | null = null;
  archivoSeleccionado: File | null = null;

  productoForm = new FormGroup({
    nombre: new FormControl('', [Validators.required]),
    precio: new FormControl(0, [Validators.required]),
    stock: new FormControl(0, [Validators.required]),
    categoria_id: new FormControl(null, [Validators.required]),
    descripción: new FormControl('')
  });

  ngOnInit(): void {
    this.getCategorias();
  }

  loadProductos(event: any) {
    this.loading = true;
    const page = (event.first / event.rows) + 1;
    const limit = event.rows;
    this.first = event.first;
    this.rows = event.rows;

    this.getProductos(page, limit, this.buscarTexto);
  }

  getProductos(page: number = 1, limit: number = this.rows, q: string = this.buscarTexto, sort: string = '') {
    this.loading = true;
    this.productoService.funListar(page, limit, q, sort).subscribe({
      next: (res: any) => {
        this.products = res.data ? res.data : res;
        this.totalRecords = res.total ?? this.products.length;
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error al listar productos:', error);
        this.loading = false;
      }
    });
  }

  buscar() {
    this.first = 0;
    this.getProductos(1, this.rows, this.buscarTexto.trim());
  }

  getCategorias() {
    this.categoriaService.funListar().subscribe({
      next: (res: any) => {
        this.categorias = res.data ? res.data : res;
      },
      error: (error: any) => {
        console.error('Error al listar categorías:', error);
      }
    });
  }

  openNew() {
    this.producto_id = -1;
    this.productoForm.reset({ precio: 0, stock: 0, descripción: '' });
    this.productDialog = true;
  }

  editProduct(product: any) {
    this.producto_id = product.id;
    this.productoForm.patchValue({
      nombre: product.nombre,
      precio: product.precio,
      stock: product.stock,
      categoria_id: product.categoria_id || product.categoria?.id,
      descripción: product.descripción || product.descripcion || ''
    });
    this.productDialog = true;
  }

  openDialogImagen(product: any) {
    this.producto_imagen_seleccionado = product;
    this.archivoSeleccionado = null;
    if (product.image && product.image !== 'sin-imagen.png') {
      this.imagenPreview = `${this.urlServidor}/producto/file/${product.image}`;
    } else {
      this.imagenPreview = null;
    }
    this.visible_imagen = true;
  }

  onFileSelected(event: any) {
    const file: File = event.target.files?.[0];
    if (file) {
      this.archivoSeleccionado = file;
      const reader = new FileReader();
      reader.onload = () => {
        this.imagenPreview = reader.result;
      };
      reader.readAsDataURL(file);
    }
  }

  subirImagen() {
    if (!this.archivoSeleccionado || !this.producto_imagen_seleccionado) {
      Swal.fire('Atención', 'Selecciona una imagen primero', 'warning');
      return;
    }

    const formData = new FormData();
    formData.append('imagen', this.archivoSeleccionado);

    this.productoService.uploadImagen(formData, this.producto_imagen_seleccionado.id).subscribe({
      next: () => {
        this.visible_imagen = false;
        this.archivoSeleccionado = null;
        this.getProductos(Math.floor(this.first / this.rows) + 1, this.rows, this.buscarTexto);
        Swal.fire('¡Subida!', 'La imagen se guardó correctamente', 'success');
      },
      error: (error: any) => {
        console.error('Error al subir imagen:', error);
        Swal.fire('ERROR!', 'No se pudo subir la imagen', 'error');
      }
    });
  }

  guardarProducto() {
    if (this.productoForm.invalid) {
      Swal.fire('Atención', 'Completa los campos obligatorios del producto', 'warning');
      return;
    }

    const datos = {
      ...this.productoForm.value,
      precio: Number(this.productoForm.value.precio),
      stock: Number(this.productoForm.value.stock),
      categoria_id: Number(this.productoForm.value.categoria_id)
    };

    if (this.producto_id > 0) {
      this.productoService.funModificar(this.producto_id, datos).subscribe({
        next: () => {
          this.getProductos(1, this.rows, this.buscarTexto);
          this.productDialog = false;
          Swal.fire('Actualizado!', 'El producto se modificó correctamente', 'success');
        },
        error: (error: any) => {
          console.error(error);
          Swal.fire('ERROR!', 'Error al modificar el producto', 'error');
        }
      });
    } else {
      this.productoService.funGuardar(datos).subscribe({
        next: () => {
          this.getProductos(1, this.rows, this.buscarTexto);
          this.productDialog = false;
          Swal.fire('Registrado!', 'El producto se registró correctamente', 'success');
        },
        error: (error: any) => {
          console.error(error);
          Swal.fire('ERROR!', 'Error al registrar el producto', 'error');
        }
      });
    }
  }

  deleteProduct(product: any) {
    Swal.fire({
      title: '¿Está seguro de eliminar el producto?',
      text: `Se eliminará: ${product.nombre}`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.productoService.funEliminar(product.id).subscribe({
          next: () => {
            this.getProductos(1, this.rows, this.buscarTexto);
            Swal.fire('Eliminado!', 'El producto ha sido eliminado', 'success');
          },
          error: (error: any) => {
            console.error(error);
            Swal.fire('ERROR!', 'No se pudo eliminar el producto', 'error');
          }
        });
      }
    });
  }
}