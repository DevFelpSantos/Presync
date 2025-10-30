from django.db import models

# Create your models here.
class Frequencia(models.Model):
    id_frequencia = models.AutoField(primary_key=True)
    id_user = models.ForeignKey('accounts.User', on_delete=models.CASCADE, related_name='frequencias')
    id_evento = models.ForeignKey('eventos.Evento', on_delete=models.CASCADE, related_name='frequencias')
    presente = models.BooleanField(default=False)
    data_criacao = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['id_user', 'id_evento'], name='unique_aluno_evento')
        ]
        verbose_name = 'Frequência'
        verbose_name_plural = 'Frequências'
        
    def __str__(self):
        status = 'Presente' if self.presente else 'Ausente'
        # Exibe os objetos relacionados; Django fornece `id_user` e `id_evento` como atributos
        return f"Frequência {self.id_frequencia} - Aluno {self.id_user} - Evento {self.id_evento} - {status}"