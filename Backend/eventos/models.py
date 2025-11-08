from django.db import models
from turmas.models import Turma
from django.conf import settings
from django.core.exceptions import ValidationError

# Create your models here.
class Evento(models.Model):
    id_evento = models.AutoField(primary_key=True)
    turma = models.ForeignKey(Turma, on_delete=models.CASCADE, related_name='eventos')
    descricao = models.TextField()
    data_hora = models.DateTimeField()
    criado_por = models.ForeignKey(
        settings.AUTH_USER_MODEL,  # referencia o modelo customizado de User
        on_delete=models.CASCADE,
        related_name='eventos_criados',
        default=None,
    )

    class Meta:
        ordering = ['-data_hora']
        verbose_name = 'Evento'
        verbose_name_plural = 'Eventos'
    
    def clean(self):
    # Garante que apenas um usuário com role PROFESSOR possa criar eventos
        if self.criado_por and self.criado_por.role != 'PROFESSOR':
            raise ValidationError("Apenas professores podem criar eventos.")

    def __str__(self):
        return f"Evento {self.id_evento} - Turma {self.turma}"