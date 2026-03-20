from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse


def api_root(request):
    return JsonResponse({
        'message': 'HR Management System API',
        'version': '2.0',
        'endpoints': {
            'admin': '/admin/',
            'auth': {
                'register': '/api/users/register/',
                'login': '/api/users/login/',
                'logout': '/api/users/logout/',
                'refresh_token': '/api/users/token/refresh/',
                'profile': '/api/users/profile/',
                'change_password': '/api/users/change-password/',
            },
            'employees': {
                'list_create': '/api/employees/',
                'detail': '/api/employees/{id}/',
                'stats': '/api/employees/stats/',
            },
            'hrm': {
                'dashboard': '/api/hrm/dashboard/',
                'attendance': '/api/hrm/attendances/',
                'attendance_check_in': '/api/hrm/attendances/check_in/',
                'attendance_check_out': '/api/hrm/attendances/check_out/',
                'attendance_today': '/api/hrm/attendances/today/',
                'leaves': '/api/hrm/leaves/',
                'jobs': '/api/hrm/jobs/',
                'applications': '/api/hrm/applications/',
            }
        }
    })

urlpatterns = [
    path('', api_root, name='api_root'),
    path('admin/', admin.site.urls),
    path('api/users/', include('users.urls')),
    path('api/employees/', include('employees.urls')),
    path('api/hrm/', include('hrm.urls')),
]
