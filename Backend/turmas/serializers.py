from rest_framework import serializers
from .models import Turma


class TurmaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Turma
        fields = ["id_turma", "descricao", "semestre", "turno"]
        read_only_fields = ["id_turma"]
         
