# accounts/models.py
from django.contrib.auth.models import AbstractUser
from django.db import models
from turmas.models import Turma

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
