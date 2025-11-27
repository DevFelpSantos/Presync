# accounts/urls.py
from django.urls import path
from .views import RegisterView, MyTokenObtainPairView, ProfileView, UserListView, AllProfileView,UserDeleteView, SendTwoFactorView, VerifyTwoFactorView, AdminEditUserView
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("token/", MyTokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("profile/", ProfileView.as_view(), name="profile"),
    path("all-profile/", AllProfileView.as_view(), name="all_Profile"),
    path("users/", UserListView.as_view(), name="users"),
    path("change/<int:id>/", AdminEditUserView.as_view(), name="edit-user"),
    path("delete/<int:id>/", UserDeleteView.as_view(), name="user-delete"),
    path("send-2fa/", SendTwoFactorView.as_view(), name="send-2fa"),
    path("verify-2fa/", VerifyTwoFactorView.as_view(), name="verify-2fa"),

]
