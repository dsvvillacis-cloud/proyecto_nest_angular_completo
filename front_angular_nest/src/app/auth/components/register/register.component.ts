import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../service/auth.service';
import { LayoutService } from '../../../admin/layout/service/app.layout.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {

  public layoutService = inject(LayoutService);
  private authService = inject(AuthService);
  private router = inject(Router);

  mensajeError = '';
  mensajeExito = '';
  cargando = false;

  registerForm = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(3)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    confirmPassword: new FormControl('', Validators.required)
  });

  funRegistrar() {
    this.mensajeError = '';
    this.mensajeExito = '';

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      this.mensajeError = 'Complete todos los campos correctamente (contraseña mínimo 6 caracteres).';
      return;
    }

    const { name, email, password, confirmPassword } = this.registerForm.value;

    if (password !== confirmPassword) {
      this.mensajeError = 'Las contraseñas no coinciden.';
      return;
    }

    this.cargando = true;
    this.authService.registroConNest({ name, email, password }).subscribe({
      next: () => {
        this.cargando = false;
        this.mensajeExito = '¡Cuenta creada con éxito! Redirigiendo al inicio de sesión...';
        localStorage.setItem('remembered_email', email!);
        setTimeout(() => {
          this.router.navigate(['/auth/login']);
        }, 1500);
      },
      error: (error) => {
        this.cargando = false;
        if (error.status === 409) {
          this.mensajeError = 'Este correo electrónico ya está registrado.';
        } else if (error.status === 0) {
          this.mensajeError = 'No se pudo conectar con el servidor.';
        } else {
          this.mensajeError = error?.error?.message || 'Error al registrar la cuenta.';
        }
      }
    });
  }
}