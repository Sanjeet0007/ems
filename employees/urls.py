from django.urls import path
from .views import (
    EmployeeListCreateView,
    EmployeeDetailView,
    EmployeeStatsView
)

app_name = 'employees'

urlpatterns = [
    path('', EmployeeListCreateView.as_view(), name='employee_list_create'),
    path('<int:pk>/', EmployeeDetailView.as_view(), name='employee_detail'),
    path('stats/', EmployeeStatsView.as_view(), name='employee_stats'),
]
