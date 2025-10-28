from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from datetime import datetime
from .models import Evento
from .serializers import EventoSerializer

class EventoViewSet(viewsets.ModelViewSet):
    queryset = Evento.objects.all()
    serializer_class = EventoSerializer
    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=['get'])
    def hoje(self, request):
        hoje = timezone.localtime().date()
        eventos_hoje = Evento.objects.filter(
            data_hora__date=hoje
        ).order_by('data_hora')
        serializer = self.get_serializer(eventos_hoje, many=True)
        return Response(serializer.data)
