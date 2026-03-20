from rest_framework import permissions


class IsAdminRole(permissions.BasePermission):
    """
    Permission class that only allows admin users to access the view.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'admin'
        )


class IsEmployeeOwnerOrAdmin(permissions.BasePermission):
    """
    Permission class that allows:
    - Admins to access all employee records
    - Employees to access only their own employee record
    """
    
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return True

    def has_object_permission(self, request, view, obj):
        if request.user.role == 'admin':
            return True
        
        employee = getattr(request.user, 'employee', None)
        if employee and employee.id == obj.id:
            return True
        
        return False


class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Permission class that allows:
    - Read access (GET, HEAD, OPTIONS) to all authenticated users
    - Write access (POST, PUT, PATCH, DELETE) to admin users only
    """
    
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        
        if request.method in permissions.SAFE_METHODS:
            return True
        
        return request.user.role == 'admin'
