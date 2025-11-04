from rest_framework import serializers
from .models import Turma


class TurmaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Turma
        fields = ["id_turma", "descricao", "semestre", "turno"]
        read_only_fields = ["id_turma"]
        
class AdicionarAlunosSerializer(serializers.Serializer):
    
    matriculas = serializers.ListField(
        child=serializers.CharField(),
        allow_empty=False,
        help_text="Lista de matrículas dos alunos a serem adicionados à turma"
    )
         
