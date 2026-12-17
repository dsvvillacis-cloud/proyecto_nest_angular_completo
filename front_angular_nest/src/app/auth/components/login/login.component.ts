import { Component, inject, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { AuthService } from '../../service/auth.service';
import { Router } from '@angular/router';
import { LayoutService } from '../../../admin/layout/service/app.layout.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {

  public layoutService = inject(LayoutService);
  private authService = inject(AuthService);
  private router = inject(Router);

  mensajeError = '';
  mensajeExito = '';
  cargando = false;

  // Variables para el modal de "Olvidé mi contraseña"
  mostrarModalRecuperar = false;
  cargandoRecuperar = false;
  errorRecuperar = '';
  exitoRecuperar = '';

  loginForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', Validators.required),
    rememberMe: new FormControl(false)
  });

  recuperarForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    newPassword: new FormControl('', [Validators.required, Validators.minLength(6)]),
    confirmPassword: new FormControl('', Validators.required)
  });

  ngOnInit(): void {
    const savedEmail = localStorage.getItem('remembered_email');
    if (savedEmail) {
      this.loginForm.patchValue({
        email: savedEmail,
        rememberMe: true
      });
    }
  }

  funIngresar() {
    this.mensajeError = '';
    this.mensajeExito = '';

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.mensajeError = 'Ingrese un correo válido y la contraseña.';
      return;
    }

    const { email, password, rememberMe } = this.loginForm.value;
    this.cargando = true;

    this.authService.loginConNest({ email, password }).subscribe({
      next: (res) => {
        if (rememberMe && email) {
          localStorage.setItem('remembered_email', email);
        } else {
          localStorage.removeItem('remembered_email');
        }

        if (res?.token) {
          localStorage.setItem('token', res.token);
        }

        this.cargando = false;
        this.router.navigate(['/admin']);
      },
      error: (error) => {
        this.cargando = false;
        this.mensajeError = error.status === 0
          ? 'No se pudo conectar con el servidor (¿está corriendo el backend en el puerto 3000?).'
          : 'Correo o contraseña incorrectos.';
      }
    });
  }

  abrirModalRecuperar() {
    this.errorRecuperar = '';
    this.exitoRecuperar = '';
    this.recuperarForm.reset();
    // Si ya escribió su correo en el login, lo pre-llenamos en el modal
    const correoActual = this.loginForm.get('email')?.value;
    if (correoActual) {
      this.recuperarForm.patchValue({ email: correoActual });
    }
    this.mostrarModalRecuperar = true;
  }

  funRecuperarPassword() {
    this.errorRecuperar = '';
    this.exitoRecuperar = '';

    if (this.recuperarForm.invalid) {
      this.recuperarForm.markAllAsTouched();
      this.errorRecuperar = 'Complete todos los campos (mínimo 6 caracteres para la contraseña).';
      return;
    }

    const { email, newPassword, confirmPassword } = this.recuperarForm.value;

    if (newPassword !== confirmPassword) {
      this.errorRecuperar = 'Las contraseñas no coinciden.';
      return;
    }

    this.cargandoRecuperar = true;
    this.authService.resetPasswordConNest({ email: email!, newPassword: newPassword! }).subscribe({
      next: (res) => {
        this.cargandoRecuperar = false;
        this.exitoRecuperar = res?.message || 'Contraseña actualizada correctamente.';
        this.loginForm.patchValue({ email: email!, password: '' });
        setTimeout(() => {
          this.mostrarModalRecuperar = false;
          this.mensajeExito = 'Contraseña actualizada. Ya puedes iniciar sesión con tu nueva clave.';
        }, 1200);
      },
      error: (error) => {
        this.cargandoRecuperar = false;
        this.errorRecuperar = error?.error?.message || 'No se encontró una cuenta con ese correo.';
      }
    });
  }
}