from rest_framework import serializers
from .models import Evento, Turma
from accounts.models import User
from frequencia.serializers import FrequenciaDetailSerializer


class TurmaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Turma
        fields = ['id_turma', 'descricao', 'semestre', 'turno']
        read_only_fields = ['id_turma']

class UserResumoSerializer(serializers.ModelSerializer):
    nome_completo = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'nome_completo', 'matricula']

    def get_nome_completo(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip()
        

class EventoSerializer(serializers.ModelSerializer):
    # turma =  TurmaSerializer(read_only=True)
    class Meta:
        model = Evento
        fields = ['id_evento', 'turma', 'descricao', 'data_hora', 'criado_por']
        read_only_fields = ['id_evento']
        
class EventoHojeSerializer(serializers.ModelSerializer):
    """Serializer para o endpoint /eventos/hoje que inclui dados completos da turma
    e da frequência do usuário logado (quando existir)."""
    turma = TurmaSerializer(read_only=True)
    frequencia = serializers.SerializerMethodField()

    class Meta:
        model = Evento
        fields = ['id_evento', 'turma', 'descricao', 'data_hora', 'frequencia']
        read_only_fields = ['id_evento', 'frequencia']

    def get_frequencia(self, obj):
        request = self.context.get('request')
        if not request or not hasattr(request, 'user'):
            return None

        user = request.user
        try:
            freq = obj.frequencias.filter(id_user=user).first()
            if not freq:
                return None
            return FrequenciaDetailSerializer(freq, context={'request': request}).data
        except Exception:
            return None
        
class EventoDetailSerializer(serializers.ModelSerializer):
    """Serializer detalhado para o modelo Evento, incluindo dados completos da turma."""
    turma = TurmaSerializer(read_only=True)
    criado_por = UserResumoSerializer(read_only=True)
    
    class Meta:
        model = Evento
        fields = ['id_evento', 'turma', 'descricao', 'data_hora', 'criado_por']
        read_only_fields = ['id_evento']