from rest_framework import viewsets
from .models import Department, Service ,Appointment
from .serializers import DepartmentSerializer, ServiceSerializer 
from rest_framework import viewsets, generics, permissions
from rest_framework.response import Response
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.authtoken.models import Token
from django.contrib.auth import get_user_model
from .serializers import UserSerializer, RegisterSerializer, DepartmentSerializer, ServiceSerializer, AppointmentSerializer
from django.utils import timezone
from datetime import timedelta
from rest_framework.decorators import api_view

User = get_user_model()

class CustomAuthToken(ObtainAuthToken):
    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data,
                                           context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        token, created = Token.objects.get_or_create(user=user)
        return Response({
            'token': token.key,
            'user_id': user.pk,
            'username': user.username,
            'user_type': user.user_type,
            'department': user.department.id if user.department else None
        })

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]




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
    
class UserDetailView(generics.RetrieveAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]    

class AppointmentViewSet(viewsets.ModelViewSet):
    queryset = Appointment.objects.all()
    serializer_class = AppointmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'citizen':
            return self.queryset.filter(citizen=user)
        elif user.user_type == 'officer' and user.department:
            return self.queryset.filter(service__department=user.department)
        return self.queryset.none()

    def perform_create(self, serializer):
        serializer.save(citizen=self.request.user)


@api_view(['GET'])
def available_slots(request):
    service_id = request.query_params.get('service')
    date_str = request.query_params.get('date')
    
    if not service_id or not date_str:
        return Response({'error': 'Service ID and date are required'}, status=400)
    
    try:
        date = timezone.datetime.strptime(date_str, '%Y-%m-%d').date()
    except (ValueError, TypeError):
        return Response({'error': 'Invalid date format. Use YYYY-MM-DD'}, status=400)
           