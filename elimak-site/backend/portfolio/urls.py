from django.urls import path

from . import views

urlpatterns = [
    path("profile/", views.ProfileView.as_view(), name="profile"),
    path("services/", views.ServiceListView.as_view(), name="services"),
    path("works/", views.WorkListView.as_view(), name="works"),
    path("poems/", views.PoemListView.as_view(), name="poems"),
    path("poems/<slug:slug>/", views.PoemDetailView.as_view(), name="poem-detail"),
    path("contact/", views.ContactCreateView.as_view(), name="contact"),
]
