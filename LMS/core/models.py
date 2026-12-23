from django.db import models
from users.models import User
# Create your models here.
class Category(models.Model):
    title = models.CharField(
        max_length=255,
        unique=True
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return self.title
    
class Course(models.Model):
    title = models.CharField(max_length=255,unique=True)
    description = models.TextField()
    banner = models.ImageField(upload_to='course_banners/')
    price= models.FloatField()
    duration= models.FloatField()
    is_active = models.BooleanField()
    category = models.ForeignKey(Category, on_delete=models.CASCADE)
    instructor = models.ForeignKey(User,on_delete=models.CASCADE)
    COURSE_TYPE_CHOICES = [
    ('online', 'Online'),
    ('offline', 'Offline'),
]

    course_type = models.CharField(
        max_length=10,
        choices=COURSE_TYPE_CHOICES,
        default='online'
    )
    
    def __str__(self):
        return self.title
    
class CourseModule(models.Model):
    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name='modules'
    )

    title = models.CharField(max_length=255)

    

    order = models.PositiveIntegerField(default=1)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.course.title} - {self.title}"
class Lesson(models.Model):
    module = models.ForeignKey(
        CourseModule,
        on_delete=models.CASCADE,
        related_name='lessons',
        
    )

    title = models.TextField()

    
    video = models.FileField(
        upload_to='media/lesson_videos/',
        blank=True,
        null=True
    )

    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name='lessons'
    )

    order = models.PositiveIntegerField(default=0)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title
   

class Material(models.Model):
    title = models.CharField(max_length=255)

    description = models.TextField(
        blank=True,
        null=True
    )

    fil = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    file_type = models.FileField(
        upload_to='media/materials/'
    )

    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name='materials'
    )

    lesson = models.ForeignKey(
        Lesson,
        on_delete=models.CASCADE,
        related_name='materials',
        null=True,
        blank=True
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title


class Enrollment(models.Model):
    student = models.ForeignKey(
        User,
        on_delete=models.CASCADE
    )
    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE
    )
    price = models.FloatField()
    progress = models.IntegerField(default=0)
    is_active = models.BooleanField(default=False)
    is_completed = models.BooleanField(default=False)
    total_mark = models.FloatField(default=0)
    is_certicate_ready = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['student', 'course'],
                name='unique_student_course_enrollment'
            )
        ]
 
    def __str__(self):
        return f"{self.student.username} - {self.course.title}"
class LessonProgress(models.Model):
    enrollment = models.ForeignKey(
        Enrollment,
        on_delete=models.CASCADE,
        related_name='lesson_progress'
    )

    lesson = models.ForeignKey(
        Lesson,
        on_delete=models.CASCADE,
        related_name='student_progress'
    )

    is_completed = models.BooleanField(default=False)

    completed_at = models.DateTimeField(
        null=True,
        blank=True
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['enrollment', 'lesson'],
                name='unique_enrollment_lesson_progress'
            )
        ]

    def __str__(self):
        return f"{self.enrollment.student.username} - {self.lesson.title}"

import uuid


class Payment(models.Model):

    PAYMENT_METHODS = [
        ('bkash', 'bKash'),
        ('nagad', 'Nagad'),
        ('bank', 'Bank Transfer'),
    ]

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]

    student = models.ForeignKey(
        User,
        on_delete=models.CASCADE
    )

    enrollment = models.ForeignKey(
        Enrollment,
        on_delete=models.CASCADE,
        related_name='payments'
    )

    # Internal unique transaction ID
    transaction_id = models.CharField(
        max_length=100,
        unique=True,
        default=uuid.uuid4
    )

    # Manual payment information
    payment_method = models.CharField(
        max_length=20,
        choices=PAYMENT_METHODS
    )

    sender_account = models.CharField(
        max_length=50
    )

    transaction_reference = models.CharField(
        max_length=150,
        unique=True
    )

    amount = models.FloatField()

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )

    admin_note = models.TextField(
        blank=True,
        null=True
    )

    reviewed_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_payments'
    )

    gateway_transaction_id = models.CharField(
        max_length=150,
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.student.username} - {self.transaction_id}"

     
class QuestionAnswer(models.Model):
    user = models.ForeignKey(User,on_delete=models.CASCADE)
    lesson = models.ForeignKey(Lesson,on_delete=models.CASCADE)
    description = models.TextField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
             return f"{self.user.username} - {self.lesson.title}"