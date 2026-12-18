from rest_framework.pagination import PageNumberPagination

class ProductPagination(PageNumberPagination):
    page_size=6
    def get_paginated_response(self, data):
        response =super().get_paginated_response(data) 
        response.data.update({
            'current_page':self.page.number,
            'total_pages': self.page.paginator.num_pages,
            'page_size': self.page_size
        })
        return response
