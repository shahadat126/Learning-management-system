from . import models
from users.serializers import UserSerializer
from .models import LessonProgress,Enrollment
from users.models import User

from django.contrib.auth import get_user_model


from rest_framework import serializers
class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model= models.Category
        fields = '__all__'



class CourseSerializer(serializers.ModelSerializer):

    banner = serializers.ImageField(
        required=False,
        allow_null=True
    )

    instructor = serializers.PrimaryKeyRelatedField(
        queryset=get_user_model().objects.filter(role='teacher'),
        required=False
    )

    instructor_name = serializers.CharField(
        source='instructor.get_full_name',
        read_only=True
    )

    class Meta:
        model = models.Course
        fields = '__all__'

        


class LessonSerializer(serializers.ModelSerializer):

    class Meta:
        model = models.Lesson
        fields = '__all__'

    def validate(self, attrs):

        # Update-এর সময় আগের value ব্যবহার করবে
        course = attrs.get(
            'course',
            self.instance.course if self.instance else None
        )

        module = attrs.get(
            'module',
            self.instance.module if self.instance else None
        )

        # Module বাধ্যতামূলক
        if not module:
            raise serializers.ValidationError({
                'module': 'You must select a module before creating a topic.'
            })

        # Module অবশ্যই একই Course-এর হতে হবে
        if course and module.course_id != course.id:
            raise serializers.ValidationError({
                'module': 'Selected module does not belong to this course.'
            })

        return attrs

class EnrollmentCourseSerializer(serializers.ModelSerializer):

    instructor_name = serializers.CharField(
        source='instructor.username',
        read_only=True
    )

    class Meta:
        model = models.Course
        fields = [
            'id',
            'title',
            'description',
            'banner',
            'price',
            'duration',
            'is_active',
            'instructor_name',
        ]
class EnrollmentStudentSerializer(serializers.ModelSerializer):
    
    class Meta:
        model = User
        fields = [
            'id',
            'first_name',
            'last_name',
            'username',
            'email',
        ]
class EnrollmentSerializer(serializers.ModelSerializer):
    
    course_details = EnrollmentCourseSerializer(
        source='course',
        read_only=True
    )

    student_details = EnrollmentStudentSerializer(
        source='student',
        read_only=True
    )

    class Meta:
        model = models.Enrollment
        fields = '__all__'
class EnrollmentProgressSerializer(serializers.Serializer):
    
    progress = serializers.IntegerField(
        min_value=0,
        max_value=100
    )

class PaymentSerializer(serializers.ModelSerializer):

    student = UserSerializer(read_only=True)
    status = serializers.CharField(read_only=True)
    amount = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        read_only=True
    )
    reviewed_by = UserSerializer(read_only=True)
    admin_note = serializers.CharField(read_only=True)
    
    course_title = serializers.CharField(
        source='enrollment.course.title',
        read_only=True
    )

    class Meta:
        model = models.Payment
        fields = '__all__'
        read_only_fields = [
            'transaction_id',
            'created_at',
            'updated_at',
        ]

class MaterialSerializer(serializers.ModelSerializer):
    class Meta:
        model= models.Material
        fields = '__all__'
class QuestionAnswerlSerializer(serializers.ModelSerializer):
    class Meta:
        model= models.QuestionAnswer
        fields = '__all__'
        
class LessonProgressSerializer(serializers.ModelSerializer):
    
    class Meta:
        model = LessonProgress
        fields = [
            'id',
            'enrollment',
            'lesson',
            'is_completed',
            'completed_at'
        ]

        read_only_fields = [
            'id',
            'completed_at'
        ]
class LessonProgressCreateSerializer(serializers.Serializer):
    
    enrollment = serializers.IntegerField()
    lesson = serializers.IntegerField()
    
class CertificateSerializer(serializers.ModelSerializer):
    
    student_name = serializers.CharField(
        source='student.username',
        read_only=True
    )

    course_title = serializers.CharField(
        source='course.title',
        read_only=True
    )

    instructor_name = serializers.CharField(
        source='course.instructor.username',
        read_only=True
    )

    class Meta:
        model = Enrollment
        fields = [
            'id',
            'student_name',
            'course_title',
            'instructor_name',
            'progress',
            'total_mark',
            'updated_at',
        ]

class CourseModuleSerializer(serializers.ModelSerializer):
    
    class Meta:
        model = models.CourseModule
        fields = [
            'id',
            'course',
            'title',
            'order',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'created_at',
            'updated_at',
        ]
        
        