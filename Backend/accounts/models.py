# accounts/models.py
from django.contrib.auth.models import AbstractUser
from django.db import models
from turmas.models import Turma
from django.utils import timezone
from datetime import timedelta

class User(AbstractUser):
    username = None  # remover campo username padrão
    ADMIN = "ADMIN"
    PROFESSOR = "PROFESSOR"
    ALUNO = "ALUNO"
    ROLE_CHOICES = [
        (ADMIN, "Admin"),
        (PROFESSOR, "Professor"),
        (ALUNO, "Aluno"),
    ]
    
    email = models.EmailField(unique=True) 
    matricula = models.CharField(max_length=255,unique=True, default="") 
    facial = models.CharField(max_length=255, blank=True, null=True, default=None) 
    turma = models.ForeignKey(Turma, on_delete=models.SET_NULL, null=True, blank=True, related_name='alunos')
    USERNAME_FIELD = 'matricula'
    REQUIRED_FIELDS = []  
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default=ALUNO)

    def is_admin(self):
        return self.role == self.ADMIN

    def is_professor(self):
        return self.role == self.PROFESSOR

    def is_aluno(self):
        return self.role == self.ALUNO

    def __str__(self):
        return f"{self.email} ({self.role})"


class TwoFactorCode(models.Model):
    """Código temporário de 2FA enviado por e-mail ao usuário.
    - `code` é string numérica
    - `expires_at` determina a validade do código
    - `used` indica se o código já foi consumido
    """
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='twofactor_codes')
    code = models.CharField(max_length=10)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    used = models.BooleanField(default=False)

    def is_valid(self):
        return (not self.used) and (timezone.now() <= self.expires_at)

    @classmethod
    def create_code_for_user(cls, user, minutes_valid=5, code_length=6):
        import random
        code = ''.join([str(random.randint(0, 9)) for _ in range(code_length)])
        expires_at = timezone.now() + timedelta(minutes=minutes_valid)
        instance = cls.objects.create(user=user, code=code, expires_at=expires_at)
        return instance
