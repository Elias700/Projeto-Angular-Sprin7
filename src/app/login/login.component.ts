import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  nome = '';
  senha = '';
  dataAtual = new Date();

  constructor(private router: Router) {}

  login() {
    if (this.nome !== 'admin' || this.senha !== '123456') {
      alert('Nome ou senha inválidos');
    } else {
      this.router.navigate(['/home']);
    }
  }
}
