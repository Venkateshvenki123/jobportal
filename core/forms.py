from django import forms

from core.models import CourseInternshipRequest


class NewsletterSubscriptionForm(forms.Form):
    email = forms.EmailField(max_length=254)

    def clean_email(self):
        return self.cleaned_data["email"].strip().lower()


class CourseInternshipRequestForm(forms.ModelForm):
    website = forms.CharField(required=False, widget=forms.HiddenInput)

    class Meta:
        model = CourseInternshipRequest
        fields = [
            "full_name",
            "email",
            "phone",
            "request_type",
            "program_type",
            "title",
            "technology_domain",
            "learning_mode",
            "additional_requirements",
        ]
        widgets = {
            "full_name": forms.TextInput(attrs={
                "class": "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 shadow-sm transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
                "placeholder": "e.g. John Doe",
                "required": True,
            }),
            "email": forms.EmailInput(attrs={
                "class": "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 shadow-sm transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
                "placeholder": "e.g. john@example.com",
                "required": True,
            }),
            "phone": forms.TextInput(attrs={
                "class": "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 shadow-sm transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
                "placeholder": "+1 (555) 000-0000 (optional)",
            }),
            "request_type": forms.Select(attrs={
                "class": "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
                "id": "id_request_type",
            }),
            "program_type": forms.Select(attrs={
                "class": "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
            }),
            "title": forms.TextInput(attrs={
                "class": "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 shadow-sm transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
                "placeholder": "e.g. Complete Python & Django Architecture or React Frontend Internship",
                "required": True,
            }),
            "technology_domain": forms.TextInput(attrs={
                "class": "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 shadow-sm transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
                "placeholder": "e.g. Python, Java, Testing, Data Analytics, Cybersecurity, DevOps, AI/ML",
                "required": True,
            }),
            "learning_mode": forms.Select(attrs={
                "class": "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
            }),
            "additional_requirements": forms.Textarea(attrs={
                "class": "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 shadow-sm transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
                "placeholder": "Tell us about specific topics, certification needs, or timeline requirements...",
                "rows": 4,
            }),
        }

    def clean(self):
        cleaned_data = super().clean()
        if cleaned_data.get("website"):
            raise forms.ValidationError("Spam detected.")
        return cleaned_data
