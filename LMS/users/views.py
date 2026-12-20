
from rest_framework.decorators import api_view, permission_classes
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import serializers, status

from drf_spectacular.utils import extend_schema
from rest_framework_simplejwt.views import TokenObtainPairView

from users.models import User
from django.conf import settings
from django.core.mail import send_mail
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str

from .serializers import (
    UserSerializer,
    AdminUserSerializer,
    CustomTokenObtainPairSerializer,
    PasswordResetRequestSerializer,
    PasswordResetConfirmSerializer,
    LogoutSerializer,
    ProfileSerializer,
)


# =====================================
# Profile Serializer
# =====================================




# =====================================
# User Registration and List
# =====================================

@extend_schema(
    methods=['GET'],
    responses=UserSerializer(many=True)
)
@extend_schema(
    methods=['POST'],
    request=UserSerializer,
    responses=UserSerializer
)
@api_view(['GET', 'POST'])
def user_list_create(request):

    if request.method == 'GET':

        if not request.user.is_authenticated:
            return Response(
                {'detail': 'Authentication required'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if request.user.role == 'admin':
            users = User.objects.all()
        else:
            users = User.objects.filter(id=request.user.id)

        serializer = UserSerializer(users, many=True)

        return Response(serializer.data)

    elif request.method == 'POST':

        serializer = UserSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# =====================================
# JWT Login
# =====================================

class CustomTokenObtainPairView(TokenObtainPairView):

    serializer_class = CustomTokenObtainPairSerializer


# =====================================
# Profile View and Update
# =====================================


@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def profile_detail(request):

    user = request.user

    if request.method == 'GET':

        serializer = ProfileSerializer(
            user,
            context={'request': request}
        )

        return Response(serializer.data)

    elif request.method == 'PATCH':

        serializer = ProfileSerializer(
            user,
            data=request.data,
            partial=True,
            context={'request': request}
        )

        if serializer.is_valid():
            serializer.save()

            return Response({
                'message': 'Profile updated successfully.',
                'profile': serializer.data
            })

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# =====================================
# Admin User Management
# =====================================

@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def admin_user_detail(request, pk):

    if request.user.role != 'admin':
        return Response(
            {'detail': 'Only admin can manage users.'},
            status=status.HTTP_403_FORBIDDEN
        )

    try:
        user = User.objects.get(pk=pk)

    except User.DoesNotExist:
        return Response(
            {'detail': 'User not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    # GET: User details
    if request.method == 'GET':

        serializer = AdminUserSerializer(user)

        return Response(serializer.data)

    # PATCH: Update user
    elif request.method == 'PATCH':

        if user.id == request.user.id:
            return Response(
                {'detail': 'You cannot modify your own account here.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if user.role == 'admin':
            return Response(
                {'detail': 'Admin account cannot be modified here.'},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = AdminUserSerializer(
            user,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()

            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # DELETE: Delete user
    elif request.method == 'DELETE':

        if user.id == request.user.id:
            return Response(
                {'detail': 'You cannot delete your own account.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if user.role == 'admin':
            return Response(
                {'detail': 'Admin account cannot be deleted here.'},
                status=status.HTTP_403_FORBIDDEN
            )

        user.delete()

        return Response(
            {'message': 'User deleted successfully.'},
            status=status.HTTP_200_OK
        )

@api_view(['POST'])
def forgot_password(request):

    serializer = PasswordResetRequestSerializer(data=request.data)

    if serializer.is_valid():

        email = serializer.validated_data['email']

        user = User.objects.filter(
            email__iexact=email,
            is_active=True
        ).first()

        if user:

            uid = urlsafe_base64_encode(force_bytes(user.pk))

            token = default_token_generator.make_token(user)

            reset_link = (
                f"{settings.FRONTEND_URL}/reset-password/{uid}/{token}"
            )

            subject = "LMS Password Reset"

            message = f"""
Hello {user.first_name or user.username},

You requested to reset your LMS account password.

Click the link below to reset your password:

{reset_link}

If you did not request this, please ignore this email.
"""

            send_mail(
                subject,
                message,
                settings.DEFAULT_FROM_EMAIL,
                [user.email],
                fail_silently=False,
            )

        return Response({
            'message': (
                'If an account with that email exists, '
                'a password reset link has been sent.'
            )
        }, status=status.HTTP_200_OK)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )
    
@api_view(['POST'])
def reset_password(request):

    serializer = PasswordResetConfirmSerializer(data=request.data)

    if serializer.is_valid():

        uid = serializer.validated_data['uid']
        token = serializer.validated_data['token']
        new_password = serializer.validated_data['new_password']

        try:
            user_id = force_str(urlsafe_base64_decode(uid))
            user = User.objects.get(pk=user_id, is_active=True)

        except (TypeError, ValueError, OverflowError, User.DoesNotExist):

            return Response({
                'error': 'Invalid password reset link.'
            }, status=status.HTTP_400_BAD_REQUEST)

        if not default_token_generator.check_token(user, token):

            return Response({
                'error': 'Invalid or expired password reset link.'
            }, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_password)
        user.save()

        return Response({
            'message': 'Password reset successfully.'
        }, status=status.HTTP_200_OK)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):

    serializer = LogoutSerializer(data=request.data)

    if serializer.is_valid():

        try:
            refresh_token = serializer.validated_data['refresh']

            token = RefreshToken(refresh_token)
            token.blacklist()

            return Response({
                'message': 'Logout successful.'
            }, status=status.HTTP_200_OK)

        except Exception:
            return Response({
                'error': 'Invalid or expired refresh token.'
            }, status=status.HTTP_400_BAD_REQUEST)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )