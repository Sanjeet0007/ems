from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    """
    Custom exception handler that provides consistent error responses
    across the API.
    """
    response = exception_handler(exc, context)
    
    if response is not None:
        custom_response_data = {
            'success': False,
            'message': get_error_message(exc),
            'errors': response.data
        }
        response.data = custom_response_data
    
    return response


def get_error_message(exc):
    """Extract a user-friendly error message from the exception."""
    if hasattr(exc, 'detail'):
        if isinstance(exc.detail, str):
            return exc.detail
        elif isinstance(exc.detail, dict):
            return 'Validation error occurred'
        elif isinstance(exc.detail, list):
            return exc.detail[0] if exc.detail else 'An error occurred'
    return str(exc)
