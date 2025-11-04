from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Turma
from .serializers import TurmaSerializer, AdicionarAlunosSerializer
from .permissions import IsAdminOrProfessorCreateDelete
from accounts.models import User


class TurmaViewSet(viewsets.ModelViewSet):
    """CRUD completo para Turma.

    Regras de permissão:
    - GET/HEAD/OPTIONS: permitido para todos
    - POST/DELETE: apenas `ADMIN` e `PROFESSOR`
    - PUT/PATCH: qualquer usuário autenticado (ajustável)
    """
    queryset = Turma.objects.all().order_by("id_turma")
    serializer_class = TurmaSerializer
    permission_classes = [IsAdminOrProfessorCreateDelete]

    def get_serializer_class(self):
        if self.action == 'adicionar_alunos':
            return AdicionarAlunosSerializer
        return super().get_serializer_class()
    
    @action(detail=True, methods=['post'], url_path='adicionar-alunos')
    def adicionar_alunos(self, request, pk=None):
        """
        Adiciona um ou mais alunos à turma.
        Espera uma lista de matrículas no corpo da requisição:
        {
            "matriculas": ["123", "456", "789"]
        }
        """
        turma = self.get_object()
        matriculas = request.data.get('matriculas', [])
        
        if not matriculas:
            return Response(
                {"error": "É necessário fornecer pelo menos uma matrícula"},
                status=status.HTTP_400_BAD_REQUEST
            )

        sucessos = []
        erros = []

        for matricula in matriculas:
            try:
                aluno = User.objects.get(matricula=matricula)
                if aluno.role != User.ALUNO:
                    erros.append(f"Matrícula {matricula} não pertence a um aluno")
                    continue
                    
                aluno.turma = turma
                aluno.save()
                sucessos.append(matricula)
            except User.DoesNotExist:
                erros.append(f"Matrícula {matricula} não encontrada")

        response_data = {
            "mensagem": "Processamento concluído",
            "sucessos": sucessos,
            "erros": erros
        }
        
        if sucessos:
            return Response(response_data, status=status.HTTP_200_OK)
        return Response(response_data, status=status.HTTP_400_BAD_REQUEST)
