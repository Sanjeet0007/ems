from rest_framework import permissions


class IsAdminOrHR(permissions.BasePermission):
    """
    Permission to allow only Admin and HR users.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role in ['admin', 'hr']
        )


class IsAdminOrHROrReadOnly(permissions.BasePermission):
    """
    Permission to allow read access to all, write access to Admin/HR only.
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role in ['admin', 'hr']
        )


class IsOwnerOrAdminHR(permissions.BasePermission):
    """
    Permission to allow access to owner or Admin/HR.
    """
    def has_object_permission(self, request, view, obj):
        if request.user.role in ['admin', 'hr']:
            return True
        
        if hasattr(obj, 'employee'):
            return obj.employee == request.user
        
        if hasattr(obj, 'applicant'):
            return obj.applicant == request.user
        
        if hasattr(obj, 'user'):
            return obj.user == request.user
        
        return False


class CanCheckIn(permissions.BasePermission):
    """
    Permission to check if user can check in.
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        
        if request.user.role not in ['employee', 'admin', 'hr']:
            return False
        
        return True


class IsJobOwnerOrAdminHR(permissions.BasePermission):
    """
    Permission for job management.
    """
    def has_object_permission(self, request, view, obj):
        if request.user.role in ['admin', 'hr']:
            return True
        return obj.created_by == request.user


class IsApplicationReviewer(permissions.BasePermission):
    """
    Permission for reviewing job applications.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role in ['admin', 'hr']
        )
