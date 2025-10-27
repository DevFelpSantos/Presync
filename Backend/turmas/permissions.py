from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdminOrProfessorCreateDelete(BasePermission):
    """Permissão customizada:
    - Métodos seguros (GET, HEAD, OPTIONS) são permitidos para todos.
    - POST e DELETE são permitidos somente para usuários com role ADMIN ou PROFESSOR.
    - PUT/PATCH exigem usuário autenticado (ajustável).
    """

    def has_permission(self, request, view):
        # Always allow safe methods
        if request.method in SAFE_METHODS:
            return True

        user = getattr(request, "user", None)
        if not user or not user.is_authenticated:
            return False

        # POST, PUT, PATCH e DELETE só para ADMIN e PROFESSOR
        if request.method in ("POST", "PUT", "PATCH", "DELETE"):
            return getattr(user, "role", None) in ("ADMIN", "PROFESSOR")

        return False
