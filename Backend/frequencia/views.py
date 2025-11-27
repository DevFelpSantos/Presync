from django.shortcuts import render
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from drf_yasg import openapi
from drf_yasg.utils import swagger_auto_schema
from frequencia.models import Frequencia
from frequencia.serializers import FrequenciaSerializer, FrequenciaDetailSerializer
from rest_framework.permissions import IsAuthenticated
from eventos.models import Evento
from math import radians, cos, sin, asin, sqrt
from accounts.models import User


class FrequenciaViewSet(viewsets.ModelViewSet):
    queryset = Frequencia.objects.all()
    serializer_class = FrequenciaSerializer
    permission_classes = [IsAuthenticated]

    def calcular_distancia(self, lat1, lon1, lat2, lon2):
        """
        Calcula a distância em quilômetros entre dois pontos usando a fórmula de Haversine
        """
        # Converte coordenadas para radianos
        lat1, lon1, lat2, lon2 = map(radians, [lat1, lon1, lat2, lon2])
        
        # Fórmula de Haversine
        dlat = lat2 - lat1
        dlon = lon2 - lon1
        a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
        c = 2 * asin(sqrt(a))
        # Raio da Terra em quilômetros
        r = 6371
        return c * r

    @swagger_auto_schema(
        manual_parameters=[
            openapi.Parameter(
                'latitude',
                openapi.IN_QUERY,
                description='Latitude atual do aluno',
                type=openapi.TYPE_NUMBER,
                required=True
            ),
            openapi.Parameter(
                'longitude',
                openapi.IN_QUERY,
                description='Longitude atual do aluno',
                type=openapi.TYPE_NUMBER,
                required=True
            )
        ],
        responses={
            200: FrequenciaSerializer,
            400: 'Parâmetros inválidos ou localização fora do raio permitido',
            403: 'Usuário não é aluno ou não tem permissão',
            404: 'Frequência não encontrada'
        },
        operation_description="Registra presença do aluno se estiver dentro do raio de 1KM"
    )
    @action(detail=True, methods=['put'])
    def registrar_presenca(self, request, pk=None):
        # Coordenadas do ponto de referência
        LATITUDE_REF = -12.994620775509768 
        LONGITUDE_REF = -38.50915938465822
        RAIO_MAXIMO_KM = 1.0

        # Verifica se é um aluno
        if not request.user.is_aluno():
            return Response(
                {"error": "Apenas alunos podem registrar presença"}, 
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            latitude = float(request.query_params.get('latitude') or request.data.get('latitude') or 0)
            longitude = float(request.query_params.get('longitude') or request.data.get('longitude') or 0)

        except (TypeError, ValueError):
            return Response(
                {"error": "Latitude e longitude devem ser números válidos"}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        # Calcula a distância
        distancia = self.calcular_distancia(
            LATITUDE_REF, LONGITUDE_REF,
            latitude, longitude
        )

        if distancia > RAIO_MAXIMO_KM:
            return Response({
                "error": "Localização fora do raio permitido",
                "distancia": f"{distancia:.2f}km",
                "raio_maximo": f"{RAIO_MAXIMO_KM}km"
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            frequencia = self.get_object()
            
            # Verifica se a frequência pertence ao aluno
            if frequencia.id_user.id != request.user.id:
                return Response(
                    {"error": "Esta frequência não pertence a este aluno"}, 
                    status=status.HTTP_403_FORBIDDEN
                )

            # Atualiza a presença
            frequencia.presente = True
            frequencia.save()
            
            return Response(FrequenciaSerializer(frequencia).data)

        except Frequencia.DoesNotExist:
            return Response(
                {"error": "Frequência não encontrada"}, 
                status=status.HTTP_404_NOT_FOUND
            )

    @swagger_auto_schema(
        manual_parameters=[
            openapi.Parameter(
                'X-Evento-ID',
                openapi.IN_HEADER,
                description='ID do evento para filtrar as frequências',
                type=openapi.TYPE_INTEGER,
                required=True
            )
        ],
        responses={
            200: FrequenciaDetailSerializer(many=True),
            400: 'ID do evento não fornecido ou inválido',
            404: 'Evento não encontrado'
        },
        operation_description="Retorna todas as frequências de um evento específico com detalhes do aluno e evento"
    )
    @action(detail=False, methods=['get'])
    def por_evento(self, request):
        evento_id = request.headers.get('X-Evento-ID')
        if not evento_id:
            return Response(
                {"error": "O header X-Evento-ID é obrigatório"}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            # Verifica se o evento existe
            get_object_or_404(Evento, id_evento=evento_id)
            
            # Busca todas as frequências do evento com dados relacionados
            frequencias = Frequencia.objects.filter(id_evento=evento_id).select_related('id_user', 'id_evento')
            serializer = FrequenciaDetailSerializer(frequencias, many=True)
            
            return Response(serializer.data)
        except ValueError:
            return Response(
                {"error": "ID do evento inválido"}, 
                status=status.HTTP_400_BAD_REQUEST
            )