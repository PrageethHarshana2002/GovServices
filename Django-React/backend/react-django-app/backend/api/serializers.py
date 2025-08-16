from rest_framework import serializers
from .models import Department, Service

        
class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = ['id', 'name', 'description']

class ServiceSerializer(serializers.ModelSerializer):
    department = DepartmentSerializer(read_only=True)
    
    class Meta:
        model = Service
        fields = ['id', 'department', 'name', 'description', 'status', 'processing_time']

