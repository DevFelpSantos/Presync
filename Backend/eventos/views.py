from rest_framework import viewsets, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from datetime import datetime
from django.db import transaction
from .models import Evento
from .serializers import EventoSerializer, EventoHojeSerializer
from accounts.models import User
from frequencia.models import Frequencia

class EventoViewSet(viewsets.ModelViewSet):
    queryset = Evento.objects.all()
    serializer_class = EventoSerializer
    permission_classes = [IsAuthenticated]
    
    def perform_create(self, serializer):
        with transaction.atomic():
            # Salva o evento
            evento = serializer.save()
            
            # Busca todos os alunos da turma
            alunos = User.objects.filter(
                turma=evento.turma,
                role=User.ALUNO
            )
            
            # Cria um registro de frequência para cada aluno
            frequencias = [
                Frequencia(
                    id_user=aluno,
                    id_evento=evento,
                    presente=False  # Inicialmente todos estão marcados como ausentes
                )
                for aluno in alunos
            ]
            
            # Insere todos os registros de frequência de uma vez
            if frequencias:
                Frequencia.objects.bulk_create(frequencias)
    
    
    @action(detail=False, methods=['get'])
    
    def hoje(self, request):
        hoje = timezone.localtime().date()
        # Buscar apenas eventos de hoje que estejam relacionados ao usuário logado
        # Usamos a relação reversa `frequencias` (Frequencia.id_evento) para filtrar
        eventos_hoje = Evento.objects.filter(
            data_hora__date=hoje,
            frequencias__id_user=request.user
        ).distinct().order_by('data_hora')

        serializer = EventoHojeSerializer(eventos_hoje, many=True, context={'request': request})
        return Response(serializer.data)
