from rest_framework import serializers
from .models import Department, Service , Appointment
from django.contrib.auth import get_user_model
from rest_framework.validators import UniqueValidator
from django.contrib.auth.password_validation import validate_password

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 
                 'phone', 'user_type', 'department']

class RegisterSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(
        required=True,
        validators=[UniqueValidator(queryset=User.objects.all())]
    )
    password = serializers.CharField(
        write_only=True, 
        required=True, 
        validators=[validate_password]
    )
    password2 = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = ('username', 'password', 'password2', 'email', 
                 'first_name', 'last_name', 'phone', 'user_type', 'department')
        
    def validate(self, attrs):
        errors = {}
        
        # Password matching
        if attrs['password'] != attrs['password2']:
            errors['password'] = "Passwords do not match."
            errors['password2'] = "Passwords do not match."
        
        # Officer department requirement
        if attrs['user_type'] == 'officer' and not attrs.get('department'):
            errors['department'] = "Department selection is required for officers."
        
        # Phone validation
        if attrs.get('phone') and len(attrs['phone']) < 10:
            errors['phone'] = "Phone number must be at least 10 digits."
        
        if errors:
            raise serializers.ValidationError(errors)
            
        return attrs

    def create(self, validated_data):
        try:
            user = User.objects.create(
                username=validated_data['username'],
                email=validated_data['email'],
                first_name=validated_data['first_name'],
                last_name=validated_data['last_name'],
                phone=validated_data.get('phone', ''),
                user_type=validated_data['user_type'],
                department=validated_data.get('department')
            )
            user.set_password(validated_data['password'])
            user.save()
            return user
        except Exception as e:
            raise serializers.ValidationError({
                'non_field_errors': [f'Registration failed: {str(e)}']
            })

        
class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = ['id', 'name', 'description']

class ServiceSerializer(serializers.ModelSerializer):
    department = DepartmentSerializer(read_only=True)
    
    class Meta:
        model = Service
        fields = ['id', 'department', 'name', 'description', 'status', 'processing_time']

class AppointmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Appointment
        fields = ['id', 'service', 'citizen', 'date', 'time', 'purpose', 'status']
        read_only_fields = ['citizen', 'status']