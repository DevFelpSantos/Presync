# accounts/urls.py
from django.urls import path
from .views import RegisterView, MyTokenObtainPairView, ProfileView, AdminOnlyView, ProfessorOnlyView, AlunoOnlyView, AdminOrProfessorView, UserListView, AllProfileView
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("token/", MyTokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("profile/", ProfileView.as_view(), name="profile"),
    path("all-profile/", AllProfileView.as_view(), name="all_Profile"),
    path("users/", UserListView.as_view(), name="users"),
    # exemplos de rotas para roles
    path("only-admin/", AdminOnlyView.as_view(), name="only_admin"),
    path("only-professor/", ProfessorOnlyView.as_view(), name="only_professor"),
    path("only-aluno/", AlunoOnlyView.as_view(), name="only_aluno"),
    path("admin-or-professor/", AdminOrProfessorView.as_view(), name="admin_or_professor"),
]
