from django.shortcuts import render
from drf_spectacular.utils import extend_schema, inline_serializer, OpenApiParameter
from rest_framework import serializers as drf_serializers
from . import models
from . import serializers
from rest_framework.decorators import api_view,parser_classes
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.permissions import AllowAny
from .permissions import IsAdmin, IsTeacherOrAdmin
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import permission_classes
from django.shortcuts import get_object_or_404
from .permissions import IsCourseInstructorOrAdmin
from django.utils import timezone
from .serializers import LessonProgressCreateSerializer
from .models import LessonProgress, Enrollment, Lesson
from .serializers import LessonProgressSerializer,CertificateSerializer

from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Q
from rest_framework.pagination import PageNumberPagination

from django.db import transaction
# Create your views here.
@extend_schema(
    methods=['GET'],
    responses=serializers.CategorySerializer(many=True)
)
@extend_schema(
    methods=['POST'],
    request=serializers.CategorySerializer,
    responses=serializers.CategorySerializer
)
@api_view(['GET','POST'])

def category_list_create(request):
    if request.method == 'GET':
        categories = models.Category.objects.all()
        serializer = serializers.CategorySerializer(categories,many= True)
        return Response(serializer.data)
    
    elif request.method == 'POST':
        if not request.user.is_authenticated or request.user.role != 'admin':
            return Response({'detail' : "only admin can create categories"}, status= status.HTTP_403_FORBIDDEN)
        serializer = serializers.CategorySerializer(data = request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data,status=status.HTTP_201_CREATED)
        return Response(serializer.errors,status=status.HTTP_400_BAD_REQUEST)
class ListviewSet(viewsets.ModelViewSet):
    
    queryset= models.Course.objects.all()
    serializer_class = serializers.CourseSerializer

@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def category_detail_update(request, pk):

    permission = IsAdmin()

    if not permission.has_permission(request, None):
        return Response(
            {'detail': 'Only admin can manage categories'},
            status=status.HTTP_403_FORBIDDEN
        )

    category = get_object_or_404(
        models.Category,
        pk=pk
    )

    if request.method == 'GET':

        serializer = serializers.CategorySerializer(category)

        return Response(serializer.data)

    elif request.method in ['PUT', 'PATCH']:

        serializer = serializers.CategorySerializer(
            category,
            data=request.data,
            partial=(request.method == 'PATCH')
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    elif request.method == 'DELETE':

        category.delete()

        return Response(
            {'message': 'Category deleted successfully'},
            status=status.HTTP_200_OK
        )


@extend_schema(
    methods=['GET'],
    parameters=[
        OpenApiParameter(
            name='search',
            type=str,
            location=OpenApiParameter.QUERY,
            required=False,
            description='Search courses by title'
        ),
        OpenApiParameter(
            name='category',
            type=int,
            location=OpenApiParameter.QUERY,
            required=False,
            description='Filter courses by category ID'
        ),
        OpenApiParameter(
            name='course_type',
            type=str,
            location=OpenApiParameter.QUERY,
            required=False,
            description='Filter by online or offline'
        ),
    ],
    responses=inline_serializer(
        name='PaginatedCourseResponse',
        fields={
            'count': drf_serializers.IntegerField(),
            'next': drf_serializers.URLField(allow_null=True),
            'previous': drf_serializers.URLField(allow_null=True),
            'results': serializers.CourseSerializer(many=True),
        }
    )
)
@extend_schema(
    methods=['POST'],
    request={
        'multipart/form-data': serializers.CourseSerializer
    },
    responses=serializers.CourseSerializer
)
@api_view(['GET', 'POST'])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def course_list_create(request):

    # =========================
    # GET: Retrieve Course List
    # =========================
    if request.method == 'GET':

        courses = models.Course.objects.filter(
            is_active=True
        ).order_by('-id')

        # Search by Course Title
        search = request.query_params.get('search')

        if search:
            courses = courses.filter(
                title__icontains=search
            )

        # Filter by Category ID
        category = request.query_params.get('category')

        if category:
            courses = courses.filter(
                category_id=category
            )

        # Filter by Course Type
        course_type = request.query_params.get('course_type')

        if course_type:
            if course_type not in ['online', 'offline']:
                return Response(
                    {
                        'detail': 'Invalid course type. Use online or offline.'
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            courses = courses.filter(
                course_type=course_type
            )

        # Pagination: 6 Courses Per Page
        paginator = PageNumberPagination()
        paginator.page_size = 6

        paginated_courses = paginator.paginate_queryset(
            courses,
            request
        )

        serializer = serializers.CourseSerializer(
            paginated_courses,
            many=True,
            context={'request': request}
        )

        return paginator.get_paginated_response(
            serializer.data
        )

    # =========================
    # POST: Create New Course
    # =========================
    elif request.method == 'POST':

        # Only Admin and Teacher can create courses
        if (
            not request.user.is_authenticated
            or request.user.role not in ['admin', 'teacher']
        ):
            return Response(
                {
                    'detail': 'Only teachers and admins can create courses'
                },
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = serializers.CourseSerializer(
            data=request.data,
            context={'request': request}
        )

        if serializer.is_valid():

            # Teacher creates course
            if request.user.role == 'teacher':

                serializer.save(
                    instructor=request.user
                )

            # Admin creates course
            elif request.user.role == 'admin':

                instructor = serializer.validated_data.get(
                    'instructor'
                )

                if not instructor:
                    return Response(
                        {
                            'instructor': 'Please select a teacher.'
                        },
                        status=status.HTTP_400_BAD_REQUEST
                    )

                serializer.save()

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


@extend_schema(
    methods=['GET'],
    parameters=[
        OpenApiParameter(
            name='courseId',
            type=int,
            location=OpenApiParameter.QUERY,
            required=False,
            description='Course ID'
        )
    ],
    responses=serializers.LessonSerializer(many=True)
)

@extend_schema(
    methods=['POST'],
    parameters=[
        OpenApiParameter(
            name='courseId',
            type=int,
            location=OpenApiParameter.QUERY,
            required=True,
            description='Course ID'
        )
    ],
    request=serializers.LessonSerializer,
    responses=serializers.LessonSerializer
)

@extend_schema(
    methods=['GET'],
    parameters=[
        OpenApiParameter(
            name='courseId',
            type=int,
            location=OpenApiParameter.QUERY,
            required=True,
            description='Course ID'
        )
    ],
    responses=serializers.CourseModuleSerializer(many=True)
)
@extend_schema(
    methods=['POST'],
    request=serializers.CourseModuleSerializer,
    responses=serializers.CourseModuleSerializer
)
@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def course_module_list_create(request):

    # =================================
    # GET: Public Module List
    # =================================
    if request.method == 'GET':

        course_id = request.query_params.get('courseId')

        if not course_id:
            return Response(
                {'detail': 'courseId is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        course = get_object_or_404(
            models.Course,
            pk=course_id,
            is_active=True
        )

        modules = models.CourseModule.objects.filter(
            course=course,
            is_active=True
        ).order_by('order', 'id')

        serializer = serializers.CourseModuleSerializer(
            modules,
            many=True
        )

        return Response(serializer.data)

    # =================================
    # POST: Create Module
    # =================================
    elif request.method == 'POST':

        if not request.user.is_authenticated:
            return Response(
                {'detail': 'Authentication required.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if request.user.role not in ['admin', 'teacher']:
            return Response(
                {'detail': 'Only teachers and admins can create modules.'},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = serializers.CourseModuleSerializer(
            data=request.data
        )

        if serializer.is_valid():

            course = serializer.validated_data.get('course')

            if not course:
                return Response(
                    {'course': 'Course is required.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            permission = IsCourseInstructorOrAdmin()

            if not permission.has_permission(request, None):
                return Response(
                    {'detail': 'Permission denied.'},
                    status=status.HTTP_403_FORBIDDEN
                )

            if not permission.has_object_permission(
                request,
                None,
                course
            ):
                return Response(
                    {'detail': 'You can only manage your own courses.'},
                    status=status.HTTP_403_FORBIDDEN
                )

            last_module = models.CourseModule.objects.filter(
                course=course
            ).order_by('-order', '-id').first()

            next_order = (
                last_module.order + 1
                if last_module
                else 1
            )

            serializer.save(
                order=next_order
            )

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

        
@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([AllowAny])
def course_module_detail(request, pk):

    module = get_object_or_404(
        models.CourseModule,
        pk=pk
    )

    # =================================
    # GET: Public Module Details
    # =================================
    if request.method == 'GET':

        if not module.is_active or not module.course.is_active:
            return Response(
                {'detail': 'Module not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = serializers.CourseModuleSerializer(
            module
        )

        return Response(serializer.data)

    # =================================
    # Authentication
    # =================================
    if not request.user.is_authenticated:
        return Response(
            {'detail': 'Authentication required.'},
            status=status.HTTP_401_UNAUTHORIZED
        )

    permission = IsCourseInstructorOrAdmin()

    if not permission.has_permission(request, None):
        return Response(
            {'detail': 'Only teachers and admins can manage modules.'},
            status=status.HTTP_403_FORBIDDEN
        )

    if not permission.has_object_permission(
        request,
        None,
        module.course
    ):
        return Response(
            {'detail': 'You can only manage your own courses.'},
            status=status.HTTP_403_FORBIDDEN
        )

    # =================================
    # PUT / PATCH: Update Module
    # =================================
    if request.method in ['PUT', 'PATCH']:

        serializer = serializers.CourseModuleSerializer(
            module,
            data=request.data,
            partial=(request.method == 'PATCH')
        )

        if serializer.is_valid():

            # Prevent moving a module to another course
            new_course = serializer.validated_data.get(
                'course',
                module.course
            )

            if new_course.id != module.course_id:

                return Response(
                    {'course': 'Moving modules to another course is not allowed.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            serializer.save()

            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # =================================
    # DELETE: Delete Module
    # =================================
    elif request.method == 'DELETE':

        module.delete()

        return Response(
            {'message': 'Module deleted successfully.'},
            status=status.HTTP_200_OK
        )


@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def lesson_create_list(request):

    # =====================================
    # GET: Retrieve Lessons
    # =====================================
    if request.method == 'GET':

        course_id = request.query_params.get('courseId')

        if course_id:

            course = get_object_or_404(
                models.Course,
                pk=course_id
            )

            is_authenticated = request.user.is_authenticated

            is_admin = (
                is_authenticated
                and request.user.role == 'admin'
            )

            is_teacher = (
                is_authenticated
                and request.user.role == 'teacher'
                and course.instructor_id == request.user.id
            )

            # Payment-approved active enrollment
            is_enrolled = False

            if (
                is_authenticated
                and request.user.role == 'student'
            ):

                is_enrolled = models.Enrollment.objects.filter(
                    student=request.user,
                    course=course,
                    is_active=True,
                    payments__status='approved'
                ).exists()

            # Check course access
            if not course.is_active and not (
                is_admin or is_teacher or is_enrolled
            ):

                return Response(
                    {'detail': 'Course not found.'},
                    status=status.HTTP_404_NOT_FOUND
                )

            # Admin and course instructor
            if is_admin or is_teacher:

                lessons = models.Lesson.objects.filter(
                    course=course
                )

            # Approved enrolled student
            elif is_enrolled:

                lessons = models.Lesson.objects.filter(
                    course=course,
                    is_active=True
                )

            # Guest and non-enrolled student
            else:

                lessons = models.Lesson.objects.filter(
                    course=course,
                    is_active=True
                ).order_by('module__order', 'order', 'id')

                lesson_data = list(
                    lessons.values(
                        'id',
                        'module',
                        'title',
                        'order'
                    )
                )

                return Response(lesson_data)

            lessons = lessons.order_by(
                'module__order',
                'order',
                'id'
            )

        else:

            # Admin: All lessons
            if (
                request.user.is_authenticated
                and request.user.role == 'admin'
            ):

                lessons = models.Lesson.objects.all()

            # Teacher: Own course lessons
            elif (
                request.user.is_authenticated
                and request.user.role == 'teacher'
            ):

                lessons = models.Lesson.objects.filter(
                    course__instructor=request.user
                )

            else:

                return Response(
                    {'detail': 'courseId is required.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            lessons = lessons.order_by(
                'course_id',
                'module__order',
                'order',
                'id'
            )

        serializer = serializers.LessonSerializer(
            lessons,
            many=True,
            context={'request': request}
        )

        return Response(serializer.data)

    # =====================================
    # POST: Create Topic / Lesson
    # =====================================
    elif request.method == 'POST':

        # Authentication
        if not request.user.is_authenticated:

            return Response(
                {
                    'detail': 'Authentication credentials were not provided.'
                },
                status=status.HTTP_401_UNAUTHORIZED
            )

        # Role permission
        if request.user.role not in ['admin', 'teacher']:

            return Response(
                {
                    'detail': 'Only teachers and admins can create topics.'
                },
                status=status.HTTP_403_FORBIDDEN
            )

        # Course ID
        course_id = request.query_params.get('courseId')

        if not course_id:

            return Response(
                {'detail': 'Course ID is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        course = get_object_or_404(
            models.Course,
            pk=course_id
        )

        # Check course permission
        permission = IsCourseInstructorOrAdmin()

        if not permission.has_permission(request, None):

            return Response(
                {'detail': 'Permission denied.'},
                status=status.HTTP_403_FORBIDDEN
            )

        if not permission.has_object_permission(
            request,
            None,
            course
        ):

            return Response(
                {
                    'detail': 'You can only add topics to your own courses.'
                },
                status=status.HTTP_403_FORBIDDEN
            )

        # Module ID
        module_id = request.data.get('module')

        if not module_id:

            return Response(
                {
                    'module': 'Please select a module.'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Ensure module belongs to the selected course
        module = models.CourseModule.objects.filter(
            pk=module_id,
            course=course
        ).first()

        if not module:

            return Response(
                {
                    'module': 'Invalid module for this course.'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate lesson data
        serializer = serializers.LessonSerializer(
            data=request.data,
            context={'request': request}
        )

        if serializer.is_valid():

            # Order inside the selected module
            last_lesson = models.Lesson.objects.filter(
                course=course,
                module=module
            ).order_by('-order', '-id').first()

            next_order = (
                last_lesson.order + 1
                if last_lesson
                else 1
            )

            serializer.save(
                course=course,
                module=module,
                order=next_order
            )

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

# =====================================
# PUT / PATCH / DELETE: Topic Detail
# =====================================

@api_view(['PUT', 'PATCH', 'DELETE'])
@permission_classes([AllowAny])
def lesson_detail(request, pk):

    # Authentication check
    if not request.user.is_authenticated:
        return Response(
            {'detail': 'Authentication credentials were not provided.'},
            status=status.HTTP_401_UNAUTHORIZED
        )

    # Role check
    if request.user.role not in ['admin', 'teacher']:
        return Response(
            {'detail': 'Only teachers and admins can edit or delete topics.'},
            status=status.HTTP_403_FORBIDDEN
        )

    # Get Topic
    lesson = get_object_or_404(
        models.Lesson.objects.select_related('course', 'module'),
        pk=pk
    )

    # Check course permission
    permission = IsCourseInstructorOrAdmin()

    if not permission.has_permission(request, None):
        return Response(
            {'detail': 'Permission denied.'},
            status=status.HTTP_403_FORBIDDEN
        )

    if not permission.has_object_permission(
        request,
        None,
        lesson.course
    ):
        return Response(
            {'detail': 'You can only manage topics in your own courses.'},
            status=status.HTTP_403_FORBIDDEN
        )

    # =====================================
    # DELETE: Delete Topic
    # =====================================

    if request.method == 'DELETE':

        lesson.delete()

        return Response(
            {'detail': 'Topic deleted successfully.'},
            status=status.HTTP_200_OK
        )

    # =====================================
    # PUT / PATCH: Update Topic
    # =====================================

    # Prevent moving Topic to another course
    if (
        'course' in request.data
        and str(request.data.get('course')) != str(lesson.course_id)
    ):
        return Response(
            {'course': 'You cannot move a topic to another course.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Determine selected module
    module_id = request.data.get('module', lesson.module_id)

    module = models.CourseModule.objects.filter(
        pk=module_id,
        course=lesson.course
    ).first()

    if not module:
        return Response(
            {'module': 'Please select a valid module for this course.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Validate and update
    serializer = serializers.LessonSerializer(
        lesson,
        data=request.data,
        partial=(request.method == 'PATCH'),
        context={'request': request}
    )

    if serializer.is_valid():

        serializer.save(
            course=lesson.course,
            module=module
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )

@api_view(['POST'])
@permission_classes([AllowAny])
@transaction.atomic
def lesson_reorder(request):

    # =====================================
    # 1. Authentication
    # =====================================
    if not request.user.is_authenticated:
        return Response(
            {'detail': 'Authentication required.'},
            status=status.HTTP_401_UNAUTHORIZED
        )

    # =====================================
    # 2. Role Permission
    # =====================================
    if request.user.role not in ['admin', 'teacher']:
        return Response(
            {'detail': 'Only admins and teachers can reorder topics.'},
            status=status.HTTP_403_FORBIDDEN
        )

    # =====================================
    # 3. Course
    # =====================================
    course_id = request.data.get('course')

    try:
        course_id = int(course_id)
    except (TypeError, ValueError):
        return Response(
            {'course': 'A valid course ID is required.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    course = get_object_or_404(
        models.Course,
        pk=course_id
    )

    # =====================================
    # 4. Course Permission
    # =====================================
    permission = IsCourseInstructorOrAdmin()

    if not permission.has_permission(request, None):
        return Response(
            {'detail': 'Permission denied.'},
            status=status.HTTP_403_FORBIDDEN
        )

    if not permission.has_object_permission(
        request,
        None,
        course
    ):
        return Response(
            {'detail': 'You can only manage your own courses.'},
            status=status.HTTP_403_FORBIDDEN
        )

    # =====================================
    # 5. Receive Module and Topic Orders
    # =====================================
    module_orders = request.data.get('modules')

    if not isinstance(module_orders, list):
        return Response(
            {'modules': 'A list of modules is required.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # =====================================
    # 6. Get All Topics of This Course
    # =====================================
    lessons = list(
        models.Lesson.objects.select_for_update().filter(
            course=course
        )
    )

    lesson_map = {
        lesson.id: lesson
        for lesson in lessons
    }

    # =====================================
    # 7. Validate Module and Topic IDs
    # =====================================
    course_module_ids = set(
        models.CourseModule.objects.filter(
            course=course
        ).values_list('id', flat=True)
    )

    submitted_module_ids = set()
    submitted_topic_ids = set()

    updated_lessons = []

    for module_data in module_orders:

        if not isinstance(module_data, dict):
            return Response(
                {'detail': 'Invalid module data.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            module_id = int(module_data.get('module_id'))
        except (TypeError, ValueError):
            return Response(
                {'module_id': 'Invalid module ID.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if module_id not in course_module_ids:
            return Response(
                {'module_id': 'Module does not belong to this course.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if module_id in submitted_module_ids:
            return Response(
                {'module_id': 'Duplicate module ID.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        submitted_module_ids.add(module_id)

        topic_ids = module_data.get('topic_ids')

        if not isinstance(topic_ids, list):
            return Response(
                {'topic_ids': 'Topic IDs must be a list.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        for position, topic_id in enumerate(topic_ids, start=1):

            try:
                topic_id = int(topic_id)
            except (TypeError, ValueError):
                return Response(
                    {'topic_ids': 'Invalid topic ID.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if topic_id in submitted_topic_ids:
                return Response(
                    {'topic_ids': 'Duplicate topic ID.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            lesson = lesson_map.get(topic_id)

            if not lesson:
                return Response(
                    {'topic_ids': 'Topic does not belong to this course.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            submitted_topic_ids.add(topic_id)

            # Change Module and Order
            lesson.module_id = module_id
            lesson.order = position

            updated_lessons.append(lesson)

    # =====================================
    # 8. Ensure All Topics Are Included
    # =====================================
    if submitted_topic_ids != set(lesson_map.keys()):
        return Response(
            {
                'detail': (
                    'All topics of this course must be included '
                    'when updating topic order.'
                )
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # =====================================
    # 9. Save New Module and Topic Orders
    # =====================================
    if updated_lessons:
        models.Lesson.objects.bulk_update(
            updated_lessons,
            ['module', 'order']
        )

    # =====================================
    # 10. Response
    # =====================================
    return Response(
        {
            'message': 'Topic order updated successfully.',
            'course': course.id,
            'modules': [
                {
                    'module_id': module_data['module_id'],
                    'topic_ids': module_data['topic_ids']
                }
                for module_data in module_orders
            ]
        },
        status=status.HTTP_200_OK
    )


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@parser_classes([MultiPartParser, FormParser, JSONParser])
@permission_classes([AllowAny])
def course_detail_update(request, pk):

    course = get_object_or_404(
        models.Course,
        pk=pk
    )

    # =========================
    # GET: View Course Details
    # =========================
    if request.method == 'GET':
    
        if not course.is_active:
            return Response(
                {'detail': 'Course not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = serializers.CourseSerializer(
            course,
            context={'request': request}
        )

        return Response(serializer.data)

    # =========================
    # PUT, PATCH, DELETE
    # Only Admin or Course Instructor
    # =========================

    if not request.user.is_authenticated:
        return Response(
            {'detail': 'Authentication required'},
            status=status.HTTP_401_UNAUTHORIZED
        )

    permission = IsCourseInstructorOrAdmin()

    if not permission.has_permission(request, None):
        return Response(
            {
                'detail': 'Only teachers and admins can manage this course'
            },
            status=status.HTTP_403_FORBIDDEN
        )

    if not permission.has_object_permission(
        request, None, course
    ):
        return Response(
            {
                'detail': 'You can only manage your own courses'
            },
            status=status.HTTP_403_FORBIDDEN
        )

    # Update Course
    if request.method in ['PUT', 'PATCH']:

        serializer = serializers.CourseSerializer(
            course,
            data=request.data,
            partial=(request.method == 'PATCH'),
            context={'request': request}
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # Delete Course
    elif request.method == 'DELETE':

        course.delete()

        return Response(
            {'message': 'Course deleted successfully'},
            status=status.HTTP_200_OK
        )

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def enrollment_list_create(request):

    # GET: Show enrollments
    if request.method == 'GET':

        if request.user.role == 'admin':

            # Admin can see all enrollments
            enrollments = models.Enrollment.objects.all()

        elif request.user.role == 'teacher':

            # Teacher can see enrollments of own courses
            enrollments = models.Enrollment.objects.filter(
                course__instructor=request.user
            )

        else:

            # Student can see only own enrollments
            enrollments = models.Enrollment.objects.filter(
                student=request.user
            )

        serializer = serializers.EnrollmentSerializer(
            enrollments,
            many=True
        )

        return Response(serializer.data)

    # POST: Create enrollment
    elif request.method == 'POST':

        # Only students can enroll
        if request.user.role != 'student':
            return Response(
                {'detail': 'Only students can enroll in courses.'},
                status=status.HTTP_403_FORBIDDEN
            )

        course_id = request.data.get('course')

        if not course_id:
            return Response(
                {'detail': 'Course ID is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        course = get_object_or_404(
            models.Course,
            pk=course_id,
            is_active=True
        )

        # Check existing enrollment
        if models.Enrollment.objects.filter(
            student=request.user,
            course=course
        ).exists():

            return Response(
                {'detail': 'You are already enrolled in this course.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        enrollment = models.Enrollment.objects.create(
            student=request.user,
            course=course,
            price=course.price,
            is_active=False
        )

        serializer = serializers.EnrollmentSerializer(enrollment)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

@extend_schema(
    request=serializers.EnrollmentProgressSerializer,
    methods=['PATCH']
)
@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def enrollment_detail(request, pk):

    enrollment = get_object_or_404(
        models.Enrollment,
        pk=pk
    )

    # Admin can access every enrollment
    if request.user.role == 'admin':
        pass

    # Student can access only their own enrollment
    elif request.user.role == 'student':
        if enrollment.student != request.user:
            return Response(
                {'detail': 'You cannot access this enrollment.'},
                status=status.HTTP_403_FORBIDDEN
            )

    else:
        return Response(
            {'detail': 'You do not have permission to access this enrollment.'},
            status=status.HTTP_403_FORBIDDEN
        )

    # GET: Return enrollment details
    if request.method == 'GET':

        serializer = serializers.EnrollmentSerializer(enrollment)

        return Response(serializer.data)

    # PATCH: Update course progress
    if request.method == 'PATCH':

        progress = request.data.get('progress')

        if progress is None:
            return Response(
                {'progress': 'This field is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate progress
        if isinstance(progress, bool):
            return Response(
                {'progress': 'Progress must be a number between 0 and 100.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            progress = int(progress)
        except (ValueError, TypeError):
            return Response(
                {'progress': 'Progress must be a valid number.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if progress < 0 or progress > 100:
            return Response(
                {'progress': 'Progress must be between 0 and 100.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        enrollment.progress = progress

        # Automatically update completion status
        enrollment.is_completed = progress == 100

        enrollment.save(
            update_fields=[
                'progress',
                'is_completed',
                'updated_at'
            ]
        )

        serializer = serializers.EnrollmentSerializer(enrollment)

        return Response({
            'message': 'Course progress updated successfully.',
            'enrollment': serializer.data
        })

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def payment_list_create(request):

    # GET: View payments
    if request.method == 'GET':

        if request.user.role == 'admin':
            payments = models.Payment.objects.all()
        else:
            payments = models.Payment.objects.filter(
                student=request.user
            )

        serializer = serializers.PaymentSerializer(
            payments,
            many=True
        )

        return Response(serializer.data)

    # POST: Create payment request
    elif request.method == 'POST':

        if request.user.role != 'student':
            return Response(
                {'detail': 'Only students can submit payment requests.'},
                status=status.HTTP_403_FORBIDDEN
            )

        enrollment_id = request.data.get('enrollment')

        if not enrollment_id:
            return Response(
                {'detail': 'Enrollment ID is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        enrollment = get_object_or_404(
            models.Enrollment,
            pk=enrollment_id,
            student=request.user
        )

        if enrollment.is_active:
            return Response(
                {'detail': 'You are already enrolled in this course.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if models.Payment.objects.filter(
            enrollment=enrollment,
            status='approved'
        ).exists():
            return Response(
                {'detail': 'Payment already approved.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if models.Payment.objects.filter(
            enrollment=enrollment,
            status='pending'
        ).exists():
            return Response(
                {'detail': 'A payment request is already pending.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        payment_method = request.data.get('payment_method')
        sender_account = request.data.get('sender_account')
        transaction_reference = request.data.get(
            'transaction_reference'
        )

        if not all([
            payment_method,
            sender_account,
            transaction_reference
        ]):
            return Response(
                {'detail': 'All payment information is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        valid_payment_methods = [
        choice[0]
        for choice in models.Payment._meta
        .get_field('payment_method').choices
    ]

        if payment_method not in valid_payment_methods:
            return Response(
                {'detail': 'Invalid payment method.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        payment = models.Payment.objects.create(
            student=request.user,
            enrollment=enrollment,
            payment_method=payment_method,
            sender_account=sender_account,
            transaction_reference=transaction_reference,
            amount=enrollment.price,
            status='pending'
        )

        serializer = serializers.PaymentSerializer(payment)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def payment_review(request, pk):

    # Only admin can review payment
    if request.user.role != 'admin':
        return Response(
            {'detail': 'Only admin can review payments.'},
            status=status.HTTP_403_FORBIDDEN
        )

    payment = get_object_or_404(
        models.Payment,
        pk=pk
    )

    new_status = request.data.get('status')

    if new_status not in ['approved', 'rejected']:
        return Response(
            {'detail': 'Status must be approved or rejected.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if payment.status != 'pending':
        return Response(
            {'detail': 'This payment has already been reviewed.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    admin_note = request.data.get('admin_note', '')

    with transaction.atomic():

        payment.status = new_status
        payment.admin_note = admin_note
        payment.reviewed_by = request.user
        payment.save()

        enrollment = payment.enrollment

        if new_status == 'approved':
            enrollment.is_active = True
            enrollment.save(update_fields=['is_active', 'updated_at'])

        elif new_status == 'rejected':
            enrollment.is_active = False
            enrollment.save(update_fields=['is_active', 'updated_at'])

    serializer = serializers.PaymentSerializer(payment)

    return Response({
        'message': f'Payment {new_status} successfully.',
        'payment': serializer.data
    })

@extend_schema(
    methods=['GET'],
    parameters=[
        OpenApiParameter(
            name='courseId',
            type=int,
            location=OpenApiParameter.QUERY,
            required=True,
            description='Course ID'
        )
    ],
    responses=LessonProgressSerializer(many=True)
)
@extend_schema(
    methods=['POST'],
    request=LessonProgressCreateSerializer
)
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def lesson_progress_list_create(request):

    # Only students can access this API
    if request.user.role != 'student':
        return Response(
            {"detail": "Only students can access lesson progress."},
            status=status.HTTP_403_FORBIDDEN
        )

    # GET: Fetch completed lessons for a course
    if request.method == 'GET':

        course_id = request.query_params.get('courseId')

        if not course_id:
            return Response(
                {"detail": "courseId is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        progress = LessonProgress.objects.filter(
            enrollment__student=request.user,
            enrollment__course_id=course_id,
            enrollment__is_active=True,
            is_completed=True
        )

        serializer = LessonProgressSerializer(
            progress,
            many=True
        )

        return Response(serializer.data)

    # POST: Mark a lesson as completed
    enrollment_id = request.data.get('enrollment')
    lesson_id = request.data.get('lesson')

    if not enrollment_id or not lesson_id:
        return Response(
            {"detail": "enrollment and lesson are required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Find student's active enrollment
    try:
        enrollment = Enrollment.objects.get(
            id=enrollment_id,
            student=request.user,
            is_active=True
        )
    except Enrollment.DoesNotExist:
        return Response(
            {"detail": "Active enrollment not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    # Find lesson belonging to the enrolled course
    try:
        lesson = Lesson.objects.get(
            id=lesson_id,
            course=enrollment.course,
            is_active=True
        )
    except Lesson.DoesNotExist:
        return Response(
            {"detail": "Lesson not found in this course."},
            status=status.HTTP_404_NOT_FOUND
        )

    # Create progress or get existing progress
    
    progress, created = LessonProgress.objects.get_or_create(
        enrollment=enrollment,
        lesson=lesson,
        defaults={
            'is_completed': True,
            'completed_at': timezone.now()
        }
    )

    if not progress.is_completed:
        progress.is_completed = True
        progress.completed_at = timezone.now()
        progress.save()

    # Calculate total active lessons
    total_lessons = Lesson.objects.filter(
        course=enrollment.course,
        is_active=True
    ).count()

    # Calculate completed active lessons
    completed_lessons = LessonProgress.objects.filter(
        enrollment=enrollment,
        is_completed=True,
        lesson__is_active=True
    ).count()

    # Calculate course progress percentage
    if total_lessons > 0:
        enrollment.progress = round(
    (completed_lessons / total_lessons) * 100
)

    enrollment.is_completed = (
        total_lessons > 0
        and completed_lessons >= total_lessons
    )

    enrollment.save(
        update_fields=[
            'progress',
            'is_completed',
            'updated_at'
        ]
    )

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def certificate_list(request):

    if request.user.role == 'admin':
        certificates = Enrollment.objects.filter(
            is_active=True,
            is_completed=True,
            
        )

    elif request.user.role == 'student':
        certificates = Enrollment.objects.filter(
            student=request.user,
            is_active=True,
            is_completed=True,
            
        )

    else:
        return Response(
            {"detail": "You do not have permission to access certificates."},
            status=status.HTTP_403_FORBIDDEN
        )

    serializer = CertificateSerializer(
        certificates,
        many=True
    )

    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def certificate_detail(request, pk):

    try:
        certificate = Enrollment.objects.get(
            id=pk,
            is_active=True,
            is_completed=True,
            
        )

    except Enrollment.DoesNotExist:
        return Response(
            {"detail": "Certificate not found or not available."},
            status=status.HTTP_404_NOT_FOUND
        )

    if (
        request.user.role != 'admin'
        and certificate.student != request.user
    ):
        return Response(
            {"detail": "You cannot access another student's certificate."},
            status=status.HTTP_403_FORBIDDEN
        )

    if request.user.role not in ['admin', 'student']:
        return Response(
            {"detail": "You do not have permission to access certificates."},
            status=status.HTTP_403_FORBIDDEN
        )

    serializer = CertificateSerializer(certificate)

    return Response(serializer.data)