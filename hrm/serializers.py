from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import datetime, time
from .models import Attendance, LeaveRequest, Job, JobApplication

User = get_user_model()


class AttendanceSerializer(serializers.ModelSerializer):
    """Serializer for Attendance model."""
    employee_name = serializers.CharField(source='employee.get_full_name', read_only=True)
    employee_email = serializers.CharField(source='employee.email', read_only=True)
    is_editable = serializers.SerializerMethodField()

    class Meta:
        model = Attendance
        fields = [
            'id', 'employee', 'employee_name', 'employee_email', 'date',
            'check_in_time', 'check_out_time', 'status', 'late_minutes',
            'working_hours', 'notes', 'is_editable', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'late_minutes', 'working_hours', 'created_at', 'updated_at']

    def get_is_editable(self, obj):
        """Check if attendance record is editable (only for today's record)."""
        if obj.date == timezone.now().date():
            return True
        return False


class CheckInSerializer(serializers.Serializer):
    """Serializer for check-in action."""
    notes = serializers.CharField(required=False, allow_blank=True)

    def validate(self, attrs):
        """Validate check-in time rules."""
        now = timezone.now()
        current_time = now.time()
        
        if current_time < time(5, 0):  # Before 5 AM
            raise serializers.ValidationError("Check-in is not allowed before 5:00 AM.")
        
        if current_time > time(12, 0):  # After 12 PM
            raise serializers.ValidationError("Check-in is not allowed after 12:00 PM.")
        
        return attrs


class CheckOutSerializer(serializers.Serializer):
    """Serializer for check-out action."""
    notes = serializers.CharField(required=False, allow_blank=True)


class LeaveRequestSerializer(serializers.ModelSerializer):
    """Serializer for LeaveRequest model."""
    employee_name = serializers.CharField(source='employee.get_full_name', read_only=True)
    employee_email = serializers.CharField(source='employee.email', read_only=True)
    approved_by_name = serializers.CharField(
        source='approved_by.get_full_name',
        read_only=True,
        allow_null=True
    )
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    leave_type_display = serializers.CharField(source='get_leave_type_display', read_only=True)
    can_update = serializers.SerializerMethodField()

    class Meta:
        model = LeaveRequest
        fields = [
            'id', 'employee', 'employee_name', 'employee_email', 'leave_type',
            'leave_type_display', 'start_date', 'end_date', 'reason',
            'status', 'status_display', 'number_of_days', 'approved_by',
            'approved_by_name', 'approved_at', 'remarks', 'can_update',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'number_of_days', 'approved_by', 'approved_at',
            'created_at', 'updated_at'
        ]

    def get_can_update(self, obj):
        """Check if leave request can be updated (only pending)."""
        return obj.status == 'pending'

    def validate(self, attrs):
        """Validate leave dates."""
        start_date = attrs.get('start_date')
        end_date = attrs.get('end_date')
        
        if start_date and end_date:
            if end_date < start_date:
                raise serializers.ValidationError({
                    'end_date': 'End date must be after start date.'
                })
            
            if start_date < timezone.now().date():
                raise serializers.ValidationError({
                    'start_date': 'Cannot apply for leave in the past.'
                })
        
        return attrs

    def create(self, validated_data):
        """Create leave request and calculate days."""
        instance = super().create(validated_data)
        instance.calculate_days()
        instance.save()
        return instance


class LeaveApprovalSerializer(serializers.Serializer):
    """Serializer for leave approval/rejection."""
    status = serializers.ChoiceField(choices=['approved', 'rejected'])
    remarks = serializers.CharField(required=False, allow_blank=True)


class JobSerializer(serializers.ModelSerializer):
    """Serializer for Job model."""
    created_by_name = serializers.CharField(
        source='created_by.get_full_name',
        read_only=True,
        allow_null=True
    )
    salary_display = serializers.CharField(read_only=True)
    application_count = serializers.SerializerMethodField()
    is_expired = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = [
            'id', 'title', 'description', 'requirements', 'responsibilities',
            'department', 'location', 'employment_type', 'experience_level',
            'salary_min', 'salary_max', 'salary_display', 'vacancy',
            'is_active', 'deadline', 'created_by', 'created_by_name',
            'application_count', 'is_expired', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_by', 'created_at', 'updated_at']

    def get_application_count(self, obj):
        """Get total application count for this job."""
        return obj.applications.count()

    def get_is_expired(self, obj):
        """Check if job deadline has passed."""
        if obj.deadline and obj.deadline < timezone.now().date():
            return True
        return False


class JobCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating Job."""

    class Meta:
        model = Job
        fields = [
            'title', 'description', 'requirements', 'responsibilities',
            'department', 'location', 'employment_type', 'experience_level',
            'salary_min', 'salary_max', 'vacancy', 'is_active', 'deadline'
        ]

    def validate_salary(self, value):
        """Validate salary is positive."""
        if value and value < 0:
            raise serializers.ValidationError("Salary must be a positive number.")
        return value


class JobApplicationSerializer(serializers.ModelSerializer):
    """Serializer for JobApplication model."""
    job_title = serializers.CharField(source='job.title', read_only=True)
    applicant_name = serializers.CharField(
        source='applicant.get_full_name',
        read_only=True
    )
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    reviewed_by_name = serializers.CharField(
        source='reviewed_by.get_full_name',
        read_only=True,
        allow_null=True
    )
    has_resume = serializers.SerializerMethodField()

    class Meta:
        model = JobApplication
        fields = [
            'id', 'job', 'job_title', 'applicant', 'applicant_name',
            'full_name', 'email', 'phone', 'cover_letter', 'resume',
            'linkedin_url', 'portfolio_url', 'status', 'status_display',
            'interview_date', 'interview_notes', 'reviewed_by',
            'reviewed_by_name', 'reviewed_at', 'has_resume',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'applicant', 'status', 'reviewed_by', 'reviewed_at',
            'created_at', 'updated_at'
        ]

    def get_has_resume(self, obj):
        """Check if application has resume."""
        return bool(obj.resume)


class JobApplicationCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating JobApplication."""

    class Meta:
        model = JobApplication
        fields = [
            'job', 'full_name', 'email', 'phone', 'cover_letter',
            'resume', 'linkedin_url', 'portfolio_url'
        ]

    def validate(self, attrs):
        """Validate application."""
        job = attrs.get('job')
        user = self.context['request'].user
        
        if JobApplication.objects.filter(job=job, applicant=user).exists():
            raise serializers.ValidationError(
                "You have already applied for this job."
            )
        
        if not job.is_active:
            raise serializers.ValidationError(
                "This job is no longer accepting applications."
            )
        
        if job.deadline and job.deadline < timezone.now().date():
            raise serializers.ValidationError(
                "The application deadline for this job has passed."
            )
        
        return attrs

    def create(self, validated_data):
        """Create application with applicant info."""
        validated_data['applicant'] = self.context['request'].user
        return super().create(validated_data)


class ApplicationStatusUpdateSerializer(serializers.Serializer):
    """Serializer for updating application status."""
    status = serializers.ChoiceField(choices=[
        ('screening', 'Screening'),
        ('interview', 'Interview Scheduled'),
        ('offered', 'Offer Extended'),
        ('hired', 'Hired'),
        ('rejected', 'Rejected'),
    ])
    interview_date = serializers.DateTimeField(required=False, allow_null=True)
    interview_notes = serializers.CharField(required=False, allow_blank=True)


class DashboardStatsSerializer(serializers.Serializer):
    """Serializer for dashboard statistics."""
    total_employees = serializers.IntegerField()
    total_jobs = serializers.IntegerField()
    total_applications = serializers.IntegerField()
    pending_leaves = serializers.IntegerField()
    today_attendance = serializers.IntegerField()
    attendance_rate = serializers.FloatField()
