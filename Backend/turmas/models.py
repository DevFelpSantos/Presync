from django.db import models


class Turma(models.Model):
    ROLE_CHOICES = [
        ("MATUTINO", "Matutino"),
        ("VESPERTINO", "Vespertino"),
        ("NOTURNO", "Noturno"),
    ]
    id_turma = models.AutoField(primary_key=True)
    semestre = models.CharField(max_length=255, blank=True)
    turno = models.CharField(max_length=255, choices=ROLE_CHOICES, default="MATUTINO")
    descricao = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return f"{self.id_turma} - {self.descricao}"

    class Meta:
        verbose_name = "Turma"
