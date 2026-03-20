from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Employee

User = get_user_model()


class EmployeeSerializer(serializers.ModelSerializer):
    """Serializer for Employee model with all fields."""
    created_by_name = serializers.ReadOnlyField()
    created_by_email = serializers.SerializerMethodField()

    class Meta:
        model = Employee
        fields = [
            'id', 'name', 'email', 'phone', 'department', 'role',
            'salary', 'date_joined', 'is_active', 'created_by',
            'created_by_name', 'created_by_email', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'date_joined', 'created_at', 'updated_at', 'created_by']

    def get_created_by_email(self, obj):
        """Get the email of the user who created this employee."""
        return obj.created_by.email if obj.created_by else None


class EmployeeCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating new employees."""

    class Meta:
        model = Employee
        fields = [
            'name', 'email', 'phone', 'department', 'role', 'salary'
        ]

    def validate_email(self, value):
        """Validate that email is unique."""
        if Employee.objects.filter(email=value).exists():
            raise serializers.ValidationError('An employee with this email already exists.')
        return value

    def validate_salary(self, value):
        """Validate that salary is positive if provided."""
        if value and value < 0:
            raise serializers.ValidationError('Salary must be a positive number.')
        return value


class EmployeeUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating employee information."""

    class Meta:
        model = Employee
        fields = [
            'name', 'phone', 'department', 'role', 'salary', 'is_active'
        ]

    def validate_salary(self, value):
        """Validate that salary is positive if provided."""
        if value and value < 0:
            raise serializers.ValidationError('Salary must be a positive number.')
        return value

    def validate_email(self, value):
        """Validate email uniqueness excluding current instance."""
        instance = self.instance
        if Employee.objects.exclude(pk=instance.pk).filter(email=value).exists():
            raise serializers.ValidationError('An employee with this email already exists.')
        return value


class EmployeeListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for employee listing with pagination."""
    
    class Meta:
        model = Employee
        fields = [
            'id', 'name', 'email', 'department', 'role', 
            'date_joined', 'is_active'
        ]


class EmployeeDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for single employee view."""
    created_by_name = serializers.ReadOnlyField()
    created_by_email = serializers.SerializerMethodField()

    class Meta:
        model = Employee
        fields = [
            'id', 'name', 'email', 'phone', 'department', 'role',
            'salary', 'date_joined', 'is_active', 'created_by',
            'created_by_name', 'created_by_email', 'created_at', 'updated_at'
        ]

    def get_created_by_email(self, obj):
        """Get the email of the user who created this employee."""
        return obj.created_by.email if obj.created_by else None
