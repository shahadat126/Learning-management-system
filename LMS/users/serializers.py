from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from django.contrib.auth.password_validation import validate_password

from .models import User


# =====================================
# User Registration Serializer
# =====================================

class UserSerializer(serializers.ModelSerializer):

    class Meta:
        model = User

        fields = [
            'id',
            'first_name',
            'last_name',
            'username',
            'email',
            'mobile_no',
            'role',
            'password'
        ]

        extra_kwargs = {
            'password': {'write_only': True},
            'role': {'read_only': True},
        }

    def create(self, validated_data):

        password = validated_data.pop('password')

        user = User.objects.create_user(
            password=password,
            role='student',
            **validated_data
        )

        return user


# =====================================
# JWT Login Serializer
# =====================================


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):

    def validate(self, attrs):

        data = super().validate(attrs)

        user = self.user

        request = self.context.get('request')

        profile_image = None

        if user.profile_image:
            profile_image = user.profile_image.url

            if request:
                profile_image = request.build_absolute_uri(
                    profile_image
                )

        data['user'] = {
            'id': user.id,
            'username': user.username,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'email': user.email,
            'role': user.role,
            'mobile_no': user.mobile_no,
            'profile_image': profile_image,
        }

        return data


# =====================================
# Admin User Management Serializer
# =====================================

class AdminUserSerializer(serializers.ModelSerializer):

    class Meta:
        model = User

        fields = [
            'id',
            'first_name',
            'last_name',
            'username',
            'email',
            'mobile_no',
            'role',
            'is_active',
        ]

        read_only_fields = ['id', 'username']


# =====================================
# Password Reset Request Serializer
# =====================================

class PasswordResetRequestSerializer(serializers.Serializer):

    email = serializers.EmailField(required=True)


# =====================================
# Password Reset Confirm Serializer
# =====================================

class PasswordResetConfirmSerializer(serializers.Serializer):

    uid = serializers.CharField(required=True)

    token = serializers.CharField(required=True)

    new_password = serializers.CharField(
        write_only=True,
        required=True
    )

    confirm_password = serializers.CharField(
        write_only=True,
        required=True
    )

    def validate(self, attrs):

        new_password = attrs.get('new_password')
        confirm_password = attrs.get('confirm_password')

        # Check password matching
        if new_password != confirm_password:
            raise serializers.ValidationError({
                'confirm_password': 'Passwords do not match.'
            })

        # Check Django password validation rules
        validate_password(new_password)

        return attrs

class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField(required=True)
    token = serializers.CharField(required=True)

    new_password = serializers.CharField(
        write_only=True,
        required=True
    )

    confirm_password = serializers.CharField(
        write_only=True,
        required=True
    )

    def validate(self, attrs):
        new_password = attrs.get('new_password')
        confirm_password = attrs.get('confirm_password')

        if new_password != confirm_password:
            raise serializers.ValidationError({
                'confirm_password': 'Passwords do not match.'
            })

        validate_password(new_password)

        return attrs

class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField(required=True)
    

class ProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = User

        fields = [
            'id',
            'username',
            'first_name',
            'last_name',
            'email',
            'mobile_no',
            'role',
            'profile_image',
        ]

        read_only_fields = [
            'id',
            'username',
            'role',
        ]
