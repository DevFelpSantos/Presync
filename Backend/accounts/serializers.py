# accounts/serializers.py
from django.contrib.auth import authenticate
from rest_framework import serializers
from .models import User, Turma
from django.contrib.auth.password_validation import validate_password
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework import serializers
from .models import TwoFactorCode


class TwoFactorVerifySerializer(serializers.Serializer):
    code = serializers.CharField(max_length=10, required=True)

class TwoFactorSendSerializer(serializers.Serializer):
    # opcional se você quiser permitir envio para um e-mail/matricula
    pass
class UserUpdateSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(required=False)
    class Meta:
        model = User
        fields = ["matricula","first_name", "last_name","email", "role", "turma"]

class TurmaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Turma
        fields = ["id_turma", "descricao", "semestre", "turno"]
        read_only_fields = ["id_turma"]
        
class UserSerializer(serializers.ModelSerializer):
    turma = TurmaSerializer(read_only=True)
    class Meta:
        model = User
        fields = ["id", "email","matricula", "first_name", "last_name", "role","turma"]

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = ("email","matricula", "password", "password2", "first_name", "last_name","facial", "role")
        extra_kwargs = {"role": {"required": True},"email": {"required": True},}  

    def validate(self, attrs):
        if attrs["password"] != attrs["password2"]:
            raise serializers.ValidationError({"password": "Password fields didn't match."})
        return attrs

    def create(self, validated_data):
        validated_data.pop("password2", None)
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user

# Custom Token serializer para incluir role + outras claims no token
class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        try:
            # attrs agora contém 'matricula' e 'password'
            data = super().validate(attrs)
            data['role'] = self.user.role
            data['matricula'] = self.user.matricula  # troquei email por matricula
            refresh = self.get_token(self.user)
            data = {
                "refresh": str(refresh),
                "access": str(refresh.access_token)
            }
        except Exception:
            raise serializers.ValidationError({"detail":"Matrícula ou senha incorretos."})
        return data
    

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['role'] = user.role
        token['matricula'] = user.matricula  # troquei email por matricula
        return token
