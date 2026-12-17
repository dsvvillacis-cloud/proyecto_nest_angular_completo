import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class ProductoService {
  private baseUrl = environment.urlServidor;
  private http = inject(HttpClient);

  funListar(page: number = 1, limit: number = 10, q: string = '', sort: string = '') {
    let url = `${this.baseUrl}/producto/back?page=${page}&limit=${limit}`;
    if (q) url += `&q=${q}`;
    if (sort) url += `&sort=${sort}`;
    return this.http.get(url);
  }

  funGuardar(registro: any) {
    return this.http.post(`${this.baseUrl}/producto`, registro);
  }

  funModificar(id: number, registro: any) {
    return this.http.patch(`${this.baseUrl}/producto/${id}`, registro);
  }

  funEliminar(id: number) {
    return this.http.delete(`${this.baseUrl}/producto/${id}`);
  }

  uploadImagen(formData: FormData, id: number) {
    return this.http.post(`${this.baseUrl}/producto/${id}/actualizar-imagen`, formData);
  }
}