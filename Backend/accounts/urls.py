# accounts/urls.py
from django.urls import path
from .views import RegisterView, MyTokenObtainPairView, ProfileView, UserListView, AllProfileView,UserDeleteView
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("token/", MyTokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("profile/", ProfileView.as_view(), name="profile"),
    path("all-profile/", AllProfileView.as_view(), name="all_Profile"),
    path("users/", UserListView.as_view(), name="users"),
    path("delete/<int:id>/", UserDeleteView.as_view(), name="user-delete"),

]
