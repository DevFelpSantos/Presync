from django.db import models
from turmas.models import Turma

# Create your models here.
class Evento(models.Model):
    id_evento = models.AutoField(primary_key=True)
    turma = models.ForeignKey(Turma, on_delete=models.CASCADE, related_name='eventos')
    descricao = models.TextField()
    data_hora = models.DateTimeField()

    class Meta:
        ordering = ['-data_hora']
        verbose_name = 'Evento'
        verbose_name_plural = 'Eventos'

    def __str__(self):
        return f"Evento {self.id_evento} - Turma {self.turma}"