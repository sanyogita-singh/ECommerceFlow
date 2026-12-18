from django_filters import rest_framework as filters
from .models import Product
from django import forms


class ProductFilterForm(forms.Form):

    def clean(self):
        cleaned_data = super().clean()

        minimum = cleaned_data.get('min_price')
        maximum = cleaned_data.get('max_price')

        if minimum is not None and maximum is not None:
            if minimum > maximum:
                raise forms.ValidationError(
                    'Minimum price cannot exceed maximum price.'
                )

        return cleaned_data

class ProductFilter(filters.FilterSet):
    category= filters.CharFilter(field_name='category__slug', lookup_expr='exact')
    min_price=filters.NumberFilter(field_name='price', lookup_expr='gte', min_value=0)
    max_price=filters.NumberFilter(field_name='price', lookup_expr='lte', min_value=0)

    class Meta:
        model=Product
        fields=['category','min_price', 'max_price']
        form=ProductFilterForm

        
