from django.contrib import admin
from .models import Turma


@admin.register(Turma)
class TurmaAdmin(admin.ModelAdmin):
    list_display = ("id_turma", "descricao")
    search_fields = ("id_turma", "descricao")
