from django.contrib import admin
from .models import Attendance, LeaveRequest, Job, JobApplication


@admin.register(Attendance)
class AttendanceAdmin(admin.ModelAdmin):
    """Admin configuration for Attendance model."""
    list_display = [
        'employee', 'date', 'check_in_time', 'check_out_time',
        'status', 'late_minutes', 'working_hours'
    ]
    list_filter = ['status', 'date']
    search_fields = ['employee__first_name', 'employee__last_name', 'employee__email']
    ordering = ['-date', '-check_in_time']
    date_hierarchy = 'date'


@admin.register(LeaveRequest)
class LeaveRequestAdmin(admin.ModelAdmin):
    """Admin configuration for LeaveRequest model."""
    list_display = [
        'employee', 'leave_type', 'start_date', 'end_date',
        'number_of_days', 'status', 'approved_by'
    ]
    list_filter = ['status', 'leave_type', 'created_at']
    search_fields = ['employee__first_name', 'employee__last_name', 'reason']
    ordering = ['-created_at']
    raw_id_fields = ['employee', 'approved_by']


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    """Admin configuration for Job model."""
    list_display = [
        'title', 'department', 'location', 'employment_type',
        'vacancy', 'is_active', 'deadline', 'created_by'
    ]
    list_filter = ['is_active', 'department', 'employment_type', 'created_at']
    search_fields = ['title', 'description', 'requirements']
    ordering = ['-created_at']
    raw_id_fields = ['created_by']


@admin.register(JobApplication)
class JobApplicationAdmin(admin.ModelAdmin):
    """Admin configuration for JobApplication model."""
    list_display = [
        'full_name', 'job', 'email', 'status',
        'reviewed_by', 'created_at'
    ]
    list_filter = ['status', 'created_at']
    search_fields = ['full_name', 'email', 'job__title']
    ordering = ['-created_at']
    raw_id_fields = ['job', 'applicant', 'reviewed_by']
