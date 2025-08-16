from rest_framework import viewsets
from .models import Department, Service
from .serializers import DepartmentSerializer, ServiceSerializer




class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer

class ServiceViewSet(viewsets.ModelViewSet):
    queryset = Service.objects.all()
    serializer_class = ServiceSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        department = self.request.query_params.get('department')
        if department:
            queryset = queryset.filter(department__id=department)
        return queryset
    

