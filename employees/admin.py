from django.contrib import admin
from .models import Employee


@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    """Admin configuration for Employee model."""
    list_display = [
        'name', 'email', 'department', 'role', 
        'salary', 'is_active', 'date_joined', 'created_at'
    ]
    list_filter = ['department', 'role', 'is_active', 'date_joined']
    search_fields = ['name', 'email', 'phone']
    ordering = ['-created_at']
    readonly_fields = ['date_joined', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Personal Information', {
            'fields': ('name', 'email', 'phone')
        }),
        ('Job Information', {
            'fields': ('department', 'role', 'salary')
        }),
        ('Status', {
            'fields': ('is_active', 'created_by')
        }),
        ('Important Dates', {
            'fields': ('date_joined', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
