from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework.pagination import PageNumberPagination

from .models import Employee
from .serializers import (
    EmployeeSerializer,
    EmployeeCreateSerializer,
    EmployeeUpdateSerializer,
    EmployeeListSerializer,
    EmployeeDetailSerializer
)
from .permissions import IsAdminRole, IsAdminOrReadOnly


class EmployeePagination(PageNumberPagination):
    """Custom pagination for employee listing."""
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 100


class EmployeeListCreateView(APIView):
    """
    API endpoint for listing and creating employees.
    
    GET: List all employees (Admin sees all, Employee sees only their record)
    POST: Create a new employee (Admin only)
    """
    permission_classes = [IsAuthenticated]
    pagination_class = EmployeePagination

    def get_queryset(self):
        """Get filtered queryset based on user role."""
        queryset = Employee.objects.select_related('created_by')
        
        if self.request.user.role == 'admin':
            return queryset
        
        return queryset.filter(email=self.request.user.email)

    def get(self, request):
        """List employees with pagination, search, and filtering."""
        queryset = self.get_queryset()
        
        filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
        
        department = request.query_params.get('department')
        if department:
            queryset = queryset.filter(department=department)
        
        role = request.query_params.get('role')
        if role:
            queryset = queryset.filter(role=role)
        
        is_active = request.query_params.get('is_active')
        if is_active is not None:
            queryset = queryset.filter(is_active=is_active.lower() == 'true')
        
        search_fields = ['name', 'email']
        search_query = request.query_params.get('search')
        if search_query:
            queryset = queryset.filter(name__icontains=search_query) | \
                       queryset.filter(email__icontains=search_query)
        
        ordering = request.query_params.get('ordering', '-created_at')
        if ordering.lstrip('-') in ['name', 'email', 'department', 'role', 'date_joined', 'created_at']:
            queryset = queryset.order_by(ordering)
        
        paginator = self.pagination_class()
        page = paginator.paginate_queryset(queryset, request)
        
        if page is not None:
            serializer = EmployeeListSerializer(page, many=True)
            return paginator.get_paginated_response(serializer.data)
        
        serializer = EmployeeListSerializer(queryset, many=True)
        return Response({
            'success': True,
            'count': queryset.count(),
            'data': serializer.data
        })

    def post(self, request):
        """Create a new employee. Admin only."""
        if request.user.role != 'admin':
            return Response({
                'success': False,
                'message': 'Only admins can create employees'
            }, status=status.HTTP_403_FORBIDDEN)
        
        serializer = EmployeeCreateSerializer(data=request.data)
        if serializer.is_valid():
            employee = serializer.save(created_by=request.user)
            return Response({
                'success': True,
                'message': 'Employee created successfully',
                'data': EmployeeSerializer(employee).data
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'message': 'Failed to create employee',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


class EmployeeDetailView(APIView):
    """
    API endpoint for retrieving, updating, and deleting a single employee.
    
    GET: Retrieve employee details
    PUT/PATCH: Update employee (Admin or self)
    DELETE: Delete employee (Admin only)
    """
    permission_classes = [IsAuthenticated]

    def get_object(self, pk):
        """Get employee by primary key with optimized query."""
        try:
            return Employee.objects.select_related('created_by').get(pk=pk)
        except Employee.DoesNotExist:
            return None

    def check_access(self, request, employee):
        """Check if user has access to this employee record."""
        if request.user.role == 'admin':
            return True
        return employee.email == request.user.email

    def get(self, request, pk):
        """Retrieve employee details."""
        employee = self.get_object(pk)
        if not employee:
            return Response({
                'success': False,
                'message': 'Employee not found'
            }, status=status.HTTP_404_NOT_FOUND)
        
        if not self.check_access(request, employee):
            return Response({
                'success': False,
                'message': 'You do not have permission to view this employee'
            }, status=status.HTTP_403_FORBIDDEN)
        
        serializer = EmployeeDetailSerializer(employee)
        return Response({
            'success': True,
            'data': serializer.data
        })

    def put(self, request, pk):
        """Update employee. Admin or self only."""
        employee = self.get_object(pk)
        if not employee:
            return Response({
                'success': False,
                'message': 'Employee not found'
            }, status=status.HTTP_404_NOT_FOUND)
        
        if not self.check_access(request, employee):
            return Response({
                'success': False,
                'message': 'You do not have permission to update this employee'
            }, status=status.HTTP_403_FORBIDDEN)
        
        if request.user.role != 'admin':
            if 'is_active' in request.data:
                return Response({
                    'success': False,
                    'message': 'Only admins can update employee active status'
                }, status=status.HTTP_403_FORBIDDEN)
            if 'role' in request.data:
                return Response({
                    'success': False,
                    'message': 'Only admins can update employee role'
                }, status=status.HTTP_403_FORBIDDEN)
        
        serializer = EmployeeUpdateSerializer(
            employee,
            data=request.data,
            partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response({
                'success': True,
                'message': 'Employee updated successfully',
                'data': EmployeeSerializer(employee).data
            })
        
        return Response({
            'success': False,
            'message': 'Failed to update employee',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    def patch(self, request, pk):
        """Partially update employee."""
        return self.put(request, pk)

    def delete(self, request, pk):
        """Delete employee. Admin only."""
        if request.user.role != 'admin':
            return Response({
                'success': False,
                'message': 'Only admins can delete employees'
            }, status=status.HTTP_403_FORBIDDEN)
        
        employee = self.get_object(pk)
        if not employee:
            return Response({
                'success': False,
                'message': 'Employee not found'
            }, status=status.HTTP_404_NOT_FOUND)
        
        employee.delete()
        return Response({
            'success': True,
            'message': 'Employee deleted successfully'
        }, status=status.HTTP_204_NO_CONTENT)


class EmployeeStatsView(APIView):
    """
    API endpoint to get employee statistics.
    Admin only.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Get employee statistics."""
        if request.user.role != 'admin':
            return Response({
                'success': False,
                'message': 'Only admins can view statistics'
            }, status=status.HTTP_403_FORBIDDEN)
        
        from django.db.models import Count, Avg
        
        total_employees = Employee.objects.count()
        active_employees = Employee.objects.filter(is_active=True).count()
        inactive_employees = total_employees - active_employees
        
        department_stats = Employee.objects.values('department').annotate(
            count=Count('id')
        ).order_by('-count')
        
        role_stats = Employee.objects.values('role').annotate(
            count=Count('id')
        ).order_by('-count')
        
        avg_salary = Employee.objects.aggregate(Avg('salary'))['salary__avg']
        
        return Response({
            'success': True,
            'data': {
                'total_employees': total_employees,
                'active_employees': active_employees,
                'inactive_employees': inactive_employees,
                'average_salary': round(avg_salary, 2) if avg_salary else 0,
                'department_distribution': list(department_stats),
                'role_distribution': list(role_stats)
            }
        })
