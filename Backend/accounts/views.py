# accounts/views.py
from rest_framework import generics, permissions, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from .serializers import RegisterSerializer, UserSerializer, MyTokenObtainPairSerializer
from .models import User
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework.views import APIView
from .permissions import IsAdmin, IsProfessor, IsAluno, IsAdminOrProfessor

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]
    
class MyTokenObtainPairView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer

class ProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

class AllProfileView(APIView):
    # Usar permissão custom que checa o campo `role == 'ADMIN'` do User
    permission_classes = [IsAdmin]

    def get(self, request):
        users = User.objects.all()
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data)

# Exemplos de endpoints por role
class AdminOnlyView(APIView):
    permission_classes = [IsAdmin]
    def get(self, request):
        return Response({"detail":"Só ADMIN pode ver isso"})

class ProfessorOnlyView(APIView):
    permission_classes = [IsProfessor]
    def get(self, request):
        return Response({"detail":"Só PROFESSOR pode ver isso"})

class AlunoOnlyView(APIView):
    permission_classes = [IsAluno]
    def get(self, request):
        return Response({"detail":"Só ALUNO pode ver isso"})

class AdminOrProfessorView(APIView):
    permission_classes = [IsAdminOrProfessor]
    def get(self, request):
        return Response({"detail":"ADMIN ou PROFESSOR pode ver isso"})
    
class UserListView(APIView):
    permission_classes = [AllowAny]
    def get(self, request):
        users = User.objects.all()
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data)