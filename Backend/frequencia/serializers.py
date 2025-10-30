from rest_framework import serializers
from .models import Frequencia
from eventos.models import Evento
from accounts.models import User


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'email', 'matricula', 'role']


class EventoDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = Evento
        fields = ['id_evento', 'descricao', 'data_hora']


class FrequenciaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Frequencia
        fields = ['id_frequencia', 'id_user', 'id_evento', 'presente']
        read_only_fields = ['id_frequencia']


class FrequenciaDetailSerializer(serializers.ModelSerializer):
    aluno = UserSerializer(source='id_user', read_only=True)
    evento = EventoDetailSerializer(source='id_evento', read_only=True)
    
    class Meta:
        model = Frequencia
        fields = ['id_frequencia', 'aluno', 'evento', 'presente']
        read_only_fields = ['id_frequencia']