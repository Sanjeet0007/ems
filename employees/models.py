from django.db import models
from django.conf import settings


class Employee(models.Model):
    """
    Employee model representing employee records in the system.
    Contains all employee information including contact details,
    job information, and employment status.
    """
    
    DEPARTMENT_CHOICES = [
        ('engineering', 'Engineering'),
        ('marketing', 'Marketing'),
        ('sales', 'Sales'),
        ('hr', 'Human Resources'),
        ('finance', 'Finance'),
        ('operations', 'Operations'),
        ('design', 'Design'),
        ('support', 'Customer Support'),
        ('management', 'Management'),
    ]

    ROLE_CHOICES = [
        ('junior', 'Junior'),
        ('senior', 'Senior'),
        ('lead', 'Team Lead'),
        ('manager', 'Manager'),
        ('director', 'Director'),
        ('executive', 'Executive'),
    ]

    # Personal Information
    name = models.CharField(max_length=255)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20)
    
    # Job Information
    department = models.CharField(
        max_length=50,
        choices=DEPARTMENT_CHOICES,
        db_index=True
    )
    role = models.CharField(
        max_length=50,
        choices=ROLE_CHOICES,
        db_index=True
    )
    salary = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True
    )
    
    # Employment Information
    date_joined = models.DateField(auto_now_add=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='created_employees'
    )
    is_active = models.BooleanField(default=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'employees'
        ordering = ['-created_at']
        verbose_name = 'Employee'
        verbose_name_plural = 'Employees'
        indexes = [
            models.Index(fields=['department', 'role']),
            models.Index(fields=['name']),
            models.Index(fields=['email']),
        ]

    def __str__(self):
        return f'{self.name} - {self.department} ({self.role})'

    @property
    def created_by_name(self):
        """Return the name of the user who created this employee."""
        return self.created_by.get_full_name() if self.created_by else None
