from django.urls import path, include
from rest_framework import routers
from rest_framework.authtoken import views
from .views import  DepartmentViewSet, ServiceViewSet


router = routers.DefaultRouter()

router.register(r'departments', DepartmentViewSet)
router.register(r'services', ServiceViewSet)

urlpatterns = [
    path('', include(router.urls)),

]