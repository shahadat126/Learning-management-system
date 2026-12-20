
from django.db import models
from django.contrib.auth.models import AbstractUser


USER_ROLES = (
    ('admin', 'ADMIN'),
    ('teacher', 'TEACHER'),
    ('student', 'STUDENT')
)


class User(AbstractUser):

    role = models.CharField(
        max_length=80,
        choices=USER_ROLES
    )

    mobile_no = models.CharField(
        max_length=12
    )

    profile_image = models.ImageField(
        upload_to='profile_images/',
        blank=True,
        null=True
    )
