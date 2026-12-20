
from rest_framework.permissions import BasePermission


class IsAdmin(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'admin'
        )


class IsTeacherOrAdmin(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role in ['teacher', 'admin']
        )



class IsCourseInstructorOrAdmin(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role in ['teacher', 'admin']
        )

    def has_object_permission(self, request, view, obj):

        if request.user.role == 'admin':
            return True

        # If object is a Lesson
        if hasattr(obj, 'course'):
            return obj.course.instructor == request.user

        # If object is a Course
        return obj.instructor == request.user

