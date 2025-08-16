from django.urls import path, include
from rest_framework import routers
from rest_framework.authtoken import views
from .views import  DepartmentViewSet, ServiceViewSet
from .views import (DepartmentViewSet, ServiceViewSet, 
                   CustomAuthToken, RegisterView , UserDetailView , AppointmentViewSet)

from .views import available_slots

router = routers.DefaultRouter()

router.register(r'departments', DepartmentViewSet)
router.register(r'services', ServiceViewSet)
router.register(r'appointments', AppointmentViewSet)


urlpatterns = [
    path('', include(router.urls)),
    path('api-token-auth/', CustomAuthToken.as_view(), name='api_token_auth'),
    path('register/', RegisterView.as_view(), name='auth_register'),
    path('users/<int:pk>/', UserDetailView.as_view(), name='user-detail'),
     path('appointments/slots/', available_slots, name='available-slots'),
    
]

