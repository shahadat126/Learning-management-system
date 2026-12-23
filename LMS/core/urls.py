
from django.urls import path
from . import views

urlpatterns = [
    
    path(
        'category/',
        views.category_list_create,
        name='category-list-create'
    ),
    path(
    'category/<int:pk>/',
    views.category_detail_update,
    name='category-detail-update'
    ),
    

    path(
        'course/',
        views.course_list_create,
        name='course-list-create'
    ),

    # Course Details and Update
    path(
        'course/<int:pk>/',
        views.course_detail_update,
        name='course-detail-update'
    ),
    path(
    'course-module/',
    views.course_module_list_create,
    name='course-module-list-create'
),

path(
    'course-module/<int:pk>/',
    views.course_module_detail,
    name='course-module-detail'
),

    path(
        'lesson/',
        views.lesson_create_list,
        name='lesson-list-create'
    ),
    
    path('lesson/reorder/', views.lesson_reorder, name='lesson_reorder'),
    path(
        'lesson/<int:pk>/',
        views.lesson_detail,
        name='lesson-detail'
    ),
    path(
    'enrollment/',
    views.enrollment_list_create,
    name='enrollment-list-create'
    ),
    path(
    'enrollment/<int:pk>/',
    views.enrollment_detail,
    name='enrollment-detail'
    ),
    path(
    'payment/',
    views.payment_list_create,
    name='payment-list-create'
    ),
    path(
    'payment/<int:pk>/review/',
    views.payment_review,
    name='payment-review'
    ),
    path(
    'lesson-progress/',
    views.lesson_progress_list_create,
    name='lesson-progress'
),
    path(
    'certificate/',
    views.certificate_list,
    name='certificate-list'
),

path(
    'certificate/<int:pk>/',
    views.certificate_detail,
    name='certificate-detail'
),
]
