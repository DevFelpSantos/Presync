# accounts/views.py
from rest_framework import generics, permissions, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from .serializers import RegisterSerializer, UserSerializer, MyTokenObtainPairSerializer, UserUpdateSerializer
from .models import User
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework.views import APIView
from .permissions import IsAdmin, IsProfessor, IsAluno, IsAdminOrProfessor
from django.utils import timezone
from django.core.mail import send_mail
from django.conf import settings
from datetime import timedelta
from .serializers import TwoFactorVerifySerializer
from .models import TwoFactorCode
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi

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
    
class UserListView(APIView):
    permission_classes = [AllowAny]
    def get(self, request):
        users = User.objects.all().order_by('-id')
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data)
    
class UserDeleteView(generics.DestroyAPIView):
    queryset = User.objects.all()
    permission_classes = [IsAdmin]  # apenas admin pode deletar
    lookup_field = 'id'

class AdminEditUserView(generics.UpdateAPIView):
    queryset = User.objects.all()
    serializer_class = UserUpdateSerializer
    permission_classes = [IsAdmin] 
    lookup_field = "id"  # busca por ID

    def update(self, request, *args, **kwargs):
        response = super().update(request, *args, **kwargs)
        return Response({
            "detail": "Usuário atualizado com sucesso!",
            "user": response.data
        })


class SendTwoFactorView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def post(self, request):
        # Limite de reenvio: checar último código criado nos últimos 60 segundos
        last = TwoFactorCode.objects.filter(user=request.user).order_by('-created_at').first()
        if last and (timezone.now() - last.created_at).total_seconds() < 60 and not last.used:
            return Response({'detail': 'Aguarde antes de solicitar um novo código.'}, status=429)

        # criar novo código
        code_obj = TwoFactorCode.create_code_for_user(request.user, minutes_valid=10)

        # enviar email
        subject = 'Seu código de verificação (2FA)'
        message = f'Olá {request.user.first_name or request.user.email},\n\nSeu código de verificação é: {code_obj.code}\n\nEsse código expira em 10 minutos.'
        from_email = getattr(settings, 'DEFAULT_FROM_EMAIL', None)
        try:
            send_mail(subject, message, from_email, [request.user.email], fail_silently=False)
        except Exception as exc:
            # falha no envio, remover o código
            code_obj.delete()
            return Response({'detail': 'Erro ao enviar e-mail: ' + str(exc)}, status=502)

        return Response({'detail': 'Código enviado por email.'}, status=200)


class VerifyTwoFactorView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    @swagger_auto_schema(
    request_body=TwoFactorVerifySerializer,
        responses={
            200: openapi.Response("Código verificado com sucesso."),
            400: openapi.Response("Código inválido ou expirado.")
        }
    )
    
    def post(self, request):
        serializer = TwoFactorVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        code = serializer.validated_data['code']

        # buscar código válido
        now = timezone.now()
        code_obj = TwoFactorCode.objects.filter(user=request.user, code=code, used=False, expires_at__gte=now).order_by('-created_at').first()
        if not code_obj:
            return Response({'detail': 'Código inválido ou expirado.'}, status=400)

        # marcar como usado
        code_obj.used = True
        code_obj.save()

        return Response({'detail': 'Código verificado com sucesso.'}, status=200)