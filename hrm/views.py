from rest_framework import status, viewsets
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.filters import SearchFilter, OrderingFilter
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from django.db.models import Q, Count, Avg
from datetime import datetime, time, timedelta
from .models import Attendance, LeaveRequest, Job, JobApplication
from .serializers import (
    AttendanceSerializer, CheckInSerializer, CheckOutSerializer,
    LeaveRequestSerializer, LeaveApprovalSerializer,
    JobSerializer, JobCreateSerializer,
    JobApplicationSerializer, JobApplicationCreateSerializer,
    ApplicationStatusUpdateSerializer, DashboardStatsSerializer
)
from .permissions import (
    IsAdminOrHR, IsAdminOrHROrReadOnly, IsOwnerOrAdminHR,
    CanCheckIn, IsJobOwnerOrAdminHR, IsApplicationReviewer
)


class AttendanceViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing employee attendance.
    Supports check-in, check-out, and attendance history.
    """
    serializer_class = AttendanceSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['date', 'status', 'employee']
    search_fields = ['employee__first_name', 'employee__last_name', 'employee__email']
    ordering_fields = ['date', 'check_in_time', 'status']
    ordering = ['-date', '-check_in_time']

    def get_queryset(self):
        """Filter queryset based on user role."""
        user = self.request.user
        
        if user.role in ['admin', 'hr']:
            return Attendance.objects.select_related('employee').all()
        
        return Attendance.objects.filter(employee=user)

    def get_permissions(self):
        """Return permissions based on action."""
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminOrHR()]
        return [IsAuthenticated()]

    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def check_in(self, request):
        """
        Check-in endpoint.
        Rules:
        - Only allowed between 5:00 AM and 12:00 PM
        - One check-in per day
        - Marks as 'late' if after 9:15 AM
        """
        serializer = CheckInSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        user = request.user
        today = timezone.now().date()
        current_time = timezone.now().time()
        
        existing = Attendance.objects.filter(employee=user, date=today).first()
        if existing:
            if existing.check_in_time:
                return Response({
                    'success': False,
                    'message': 'You have already checked in today.'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            existing.check_in_time = current_time
            existing.notes = serializer.validated_data.get('notes', '')
            
            if current_time > time(9, 15):
                existing.status = 'late'
                existing.calculate_late_minutes('09:15')
            else:
                existing.status = 'present'
            
            existing.save()
            
            return Response({
                'success': True,
                'message': 'Check-in successful',
                'data': AttendanceSerializer(existing).data
            })
        
        attendance = Attendance.objects.create(
            employee=user,
            date=today,
            check_in_time=current_time,
            notes=serializer.validated_data.get('notes', '')
        )
        
        if current_time > time(9, 15):
            attendance.status = 'late'
            attendance.calculate_late_minutes('09:15')
        else:
            attendance.status = 'present'
        
        attendance.save()
        
        return Response({
            'success': True,
            'message': 'Check-in successful',
            'data': AttendanceSerializer(attendance).data
        }, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def check_out(self, request):
        """
        Check-out endpoint.
        Rules:
        - Only allowed after 6:00 PM
        - Must have checked in first
        - Auto-calculates working hours
        """
        serializer = CheckOutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        user = request.user
        today = timezone.now().date()
        current_time = timezone.now().time()
        
        if current_time < time(18, 0):
            return Response({
                'success': False,
                'message': 'Check-out is only allowed after 6:00 PM.'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        attendance = Attendance.objects.filter(employee=user, date=today).first()
        if not attendance:
            return Response({
                'success': False,
                'message': 'No check-in record found. Please check in first.'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        if attendance.check_out_time:
            return Response({
                'success': False,
                'message': 'You have already checked out today.'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        attendance.check_out_time = current_time
        attendance.notes = serializer.validated_data.get('notes', attendance.notes or '')
        attendance.calculate_working_hours()
        attendance.save()
        
        return Response({
            'success': True,
            'message': 'Check-out successful',
            'data': AttendanceSerializer(attendance).data
        })

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def today(self, request):
        """Get today's attendance record."""
        user = request.user
        today = timezone.now().date()
        
        attendance = Attendance.objects.filter(employee=user, date=today).first()
        
        if attendance:
            return Response({
                'success': True,
                'data': AttendanceSerializer(attendance).data
            })
        
        return Response({
            'success': True,
            'data': None,
            'message': 'No attendance record for today'
        })

    @action(detail=False, methods=['get'], permission_classes=[IsAdminOrHR])
    def summary(self, request):
        """Get attendance summary for management."""
        today = timezone.now().date()
        
        total_employees = Attendance.objects.filter(date=today).count()
        present = Attendance.objects.filter(date=today, status__in=['present', 'late']).count()
        late = Attendance.objects.filter(date=today, status='late').count()
        absent = Attendance.objects.filter(date=today, status='absent').count()
        
        return Response({
            'success': True,
            'data': {
                'date': today,
                'total_employees': total_employees,
                'present': present,
                'late': late,
                'absent': absent,
                'attendance_rate': round((present / total_employees * 100) if total_employees > 0 else 0, 2)
            }
        })


class LeaveRequestViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing leave requests.
    Employees can create and view their own requests.
    Admin/HR can approve/reject and view all.
    """
    serializer_class = LeaveRequestSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['status', 'leave_type', 'employee']
    search_fields = ['employee__first_name', 'employee__last_name', 'employee__email']
    ordering_fields = ['created_at', 'start_date', 'status']
    ordering = ['-created_at']

    def get_queryset(self):
        """Filter queryset based on user role."""
        user = self.request.user
        
        if user.role in ['admin', 'hr']:
            return LeaveRequest.objects.select_related('employee', 'approved_by').all()
        
        return LeaveRequest.objects.filter(employee=user)

    def get_permissions(self):
        """Return permissions based on action."""
        if self.action in ['update', 'partial_update', 'destroy']:
            return [IsOwnerOrAdminHR()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        """Create leave request for current user."""
        serializer.save(employee=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminOrHR])
    def approve(self, request, pk=None):
        """Approve a leave request."""
        leave = self.get_object()
        
        if leave.status != 'pending':
            return Response({
                'success': False,
                'message': f'Cannot approve a {leave.status} leave request.'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        leave.status = 'approved'
        leave.approved_by = request.user
        leave.approved_at = timezone.now()
        leave.remarks = request.data.get('remarks', '')
        leave.save()
        
        return Response({
            'success': True,
            'message': 'Leave request approved',
            'data': LeaveRequestSerializer(leave).data
        })

    @action(detail=True, methods=['post'], permission_classes=[IsAdminOrHR])
    def reject(self, request, pk=None):
        """Reject a leave request."""
        leave = self.get_object()
        
        if leave.status != 'pending':
            return Response({
                'success': False,
                'message': f'Cannot reject a {leave.status} leave request.'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        leave.status = 'rejected'
        leave.approved_by = request.user
        leave.approved_at = timezone.now()
        leave.remarks = request.data.get('remarks', '')
        leave.save()
        
        return Response({
            'success': True,
            'message': 'Leave request rejected',
            'data': LeaveRequestSerializer(leave).data
        })

    @action(detail=False, methods=['get'], permission_classes=[IsAdminOrHR])
    def pending_count(self, request):
        """Get count of pending leave requests."""
        count = LeaveRequest.objects.filter(status='pending').count()
        return Response({
            'success': True,
            'count': count
        })


class JobViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing job postings.
    Admin/HR can create, update, delete jobs.
    All users can view active jobs.
    """
    queryset = Job.objects.all()
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['department', 'employment_type', 'experience_level', 'is_active']
    search_fields = ['title', 'description', 'requirements', 'location']
    ordering_fields = ['created_at', 'title', 'salary_min']
    ordering = ['-created_at']

    def get_serializer_class(self):
        """Return appropriate serializer based on action."""
        if self.action in ['create', 'update', 'partial_update']:
            return JobCreateSerializer
        return JobSerializer

    def get_permissions(self):
        """Return permissions based on action."""
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminOrHR()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        """Create job with current user as creator."""
        serializer.save(created_by=self.request.user)

    def get_queryset(self):
        """Filter queryset based on action and user role."""
        queryset = Job.objects.select_related('created_by').all()
        
        if self.action == 'list':
            return queryset.filter(is_active=True)
        
        return queryset

    @action(detail=False, methods=['get'])
    def my_postings(self, request):
        """Get jobs created by current user (HR/Admin)."""
        if request.user.role not in ['admin', 'hr']:
            return Response({
                'success': False,
                'message': 'Only HR and Admin can view posting statistics.'
            }, status=status.HTTP_403_FORBIDDEN)
        
        jobs = Job.objects.filter(created_by=request.user)
        serializer = JobSerializer(jobs, many=True)
        return Response({
            'success': True,
            'count': jobs.count(),
            'data': serializer.data
        })

    @action(detail=True, methods=['get'])
    def applications(self, request, pk=None):
        """Get all applications for a specific job."""
        job = self.get_object()
        applications = JobApplication.objects.filter(job=job)
        
        page = self.paginate_queryset(applications)
        if page is not None:
            serializer = JobApplicationSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = JobApplicationSerializer(applications, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })


class JobApplicationViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing job applications.
    Employees can apply for jobs and view their applications.
    Admin/HR can view and manage all applications.
    """
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['job', 'status']
    search_fields = ['full_name', 'email', 'job__title']
    ordering_fields = ['created_at', 'status']
    ordering = ['-created_at']

    def get_queryset(self):
        """Filter queryset based on user role."""
        user = self.request.user
        
        if user.role in ['admin', 'hr']:
            return JobApplication.objects.select_related('job', 'applicant', 'reviewed_by').all()
        
        return JobApplication.objects.filter(applicant=user)

    def get_serializer_class(self):
        """Return appropriate serializer based on action."""
        if self.action == 'create':
            return JobApplicationCreateSerializer
        return JobApplicationSerializer

    def get_permissions(self):
        """Return permissions based on action."""
        if self.action in ['update_status', 'update', 'partial_update']:
            return [IsApplicationReviewer()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        """Create application with current user as applicant."""
        serializer.save(applicant=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[IsApplicationReviewer])
    def update_status(self, request, pk=None):
        """Update application status."""
        application = self.get_object()
        serializer = ApplicationStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        application.status = serializer.validated_data['status']
        application.reviewed_by = request.user
        application.reviewed_at = timezone.now()
        
        if serializer.validated_data.get('interview_date'):
            application.interview_date = serializer.validated_data['interview_date']
        
        if serializer.validated_data.get('interview_notes'):
            application.interview_notes = serializer.validated_data['interview_notes']
        
        application.save()
        
        return Response({
            'success': True,
            'message': 'Application status updated',
            'data': JobApplicationSerializer(application).data
        })

    @action(detail=False, methods=['get'], permission_classes=[IsAdminOrHR])
    def pending_count(self, request):
        """Get count of pending applications."""
        count = JobApplication.objects.filter(status='applied').count()
        return Response({
            'success': True,
            'count': count
        })

    @action(detail=False, methods=['get'])
    def my_applications(self, request):
        """Get current user's applications."""
        applications = JobApplication.objects.filter(applicant=request.user)
        serializer = JobApplicationSerializer(applications, many=True)
        return Response({
            'success': True,
            'count': applications.count(),
            'data': serializer.data
        })


class DashboardView(APIView):
    """
    Dashboard API providing role-specific statistics.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Get dashboard statistics based on user role."""
        user = request.user
        today = timezone.now().date()
        
        if user.role == 'admin':
            return self._admin_dashboard(today)
        elif user.role == 'hr':
            return self._hr_dashboard(today, user)
        else:
            return self._employee_dashboard(today, user)

    def _admin_dashboard(self, today):
        """Admin dashboard - full access to all data."""
        total_employees = Attendance.objects.filter(date=today).values('employee').distinct().count()
        present_today = Attendance.objects.filter(date=today, status__in=['present', 'late']).count()
        late_today = Attendance.objects.filter(date=today, status='late').count()
        absent_today = Attendance.objects.filter(date=today, status='absent').count()
        
        pending_leaves = LeaveRequest.objects.filter(status='pending').count()
        active_jobs = Job.objects.filter(is_active=True).count()
        total_applications = JobApplication.objects.count()
        new_applications = JobApplication.objects.filter(status='applied').count()
        
        recent_leaves = LeaveRequest.objects.filter(
            status='pending'
        ).select_related('employee')[:5]
        
        recent_applications = JobApplication.objects.filter(
            status='applied'
        ).select_related('job', 'applicant')[:5]
        
        return Response({
            'success': True,
            'role': 'admin',
            'data': {
                'stats': {
                    'total_employees': total_employees,
                    'present_today': present_today,
                    'late_today': late_today,
                    'absent_today': absent_today,
                    'attendance_rate': round((present_today / total_employees * 100) if total_employees > 0 else 0, 2),
                    'pending_leaves': pending_leaves,
                    'active_jobs': active_jobs,
                    'total_applications': total_applications,
                    'new_applications': new_applications,
                },
                'recent_leaves': LeaveRequestSerializer(recent_leaves, many=True).data,
                'recent_applications': JobApplicationSerializer(recent_applications, many=True).data,
            }
        })

    def _hr_dashboard(self, today, user):
        """HR dashboard - access to managed employees."""
        return self._admin_dashboard(today)

    def _employee_dashboard(self, today, user):
        """Employee dashboard - personal data only."""
        today_attendance = Attendance.objects.filter(
            employee=user, date=today
        ).first()
        
        my_leaves = LeaveRequest.objects.filter(
            employee=user
        ).order_by('-created_at')[:5]
        
        pending_leaves = LeaveRequest.objects.filter(
            employee=user, status='pending'
        ).count()
        
        approved_leaves = LeaveRequest.objects.filter(
            employee=user, status='approved'
        ).count()
        
        my_applications = JobApplication.objects.filter(
            applicant=user
        ).order_by('-created_at')[:5]
        
        this_month_attendances = Attendance.objects.filter(
            employee=user,
            date__month=today.month,
            date__year=today.year
        )
        
        total_working_days = this_month_attendances.count()
        days_present = this_month_attendances.filter(
            status__in=['present', 'late']
        ).count()
        days_late = this_month_attendances.filter(status='late').count()
        total_hours = sum([
            float(a.working_hours or 0) 
            for a in this_month_attendances
        ])
        
        return Response({
            'success': True,
            'role': 'employee',
            'data': {
                'stats': {
                    'present_today': today_attendance.status in ['present', 'late'] if today_attendance else False,
                    'check_in_time': today_attendance.check_in_time if today_attendance else None,
                    'check_out_time': today_attendance.check_out_time if today_attendance else None,
                    'working_hours_today': float(today_attendance.working_hours or 0) if today_attendance else 0,
                    'pending_leaves': pending_leaves,
                    'approved_leaves': approved_leaves,
                },
                'attendance_summary': {
                    'total_working_days': total_working_days,
                    'days_present': days_present,
                    'days_late': days_late,
                    'attendance_rate': round((days_present / total_working_days * 100) if total_working_days > 0 else 0, 2),
                    'total_hours_worked': round(total_hours, 2),
                },
                'recent_leaves': LeaveRequestSerializer(my_leaves, many=True).data,
                'recent_applications': JobApplicationSerializer(my_applications, many=True).data,
            }
        })
