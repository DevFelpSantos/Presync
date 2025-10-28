from rest_framework import serializers
from .models import Evento

class EventoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Evento
        fields = ['id_evento', 'turma', 'descricao', 'data_hora']
        read_only_fields = ['id_evento']