from django.test import TestCase

from articles.models import CareerArticle, ResourceCategory


class CareerArticleTests(TestCase):
    def setUp(self):
        self.category = ResourceCategory.objects.create(name="Python")
        self.article_attributes = {
            "title": "Top Python Interview Questions",
            "category": self.category,
            "summary": "A comprehensive interview preparation guide.",
            "content": "word " * 450,
        }

    def test_saving_generates_slug_and_calculates_reading_time(self):
        article = CareerArticle.objects.create(**self.article_attributes)

        self.assertEqual(article.slug, "top-python-interview-questions")
        self.assertEqual(article.reading_time_minutes, 3)
        self.assertEqual(
            str(article),
            "[Career Guide] Top Python Interview Questions",
        )

    def test_reading_time_is_at_least_one_minute_and_recalculated(self):
        article = CareerArticle.objects.create(
            **{**self.article_attributes, "content": "One short sentence."}
        )
        self.assertEqual(article.reading_time_minutes, 1)

        article.content = "word " * 201
        article.save()
        self.assertEqual(article.reading_time_minutes, 2)

    def test_published_resource_type_querysets_exclude_unpublished(self):
        published_interview = CareerArticle.objects.create(
            **self.article_attributes,
            resource_type=CareerArticle.ResourceType.INTERVIEW_QUESTIONS,
            is_featured=True,
        )
        published_resume = CareerArticle.objects.create(
            **{**self.article_attributes, "title": "ATS Resume Guide"},
            resource_type=CareerArticle.ResourceType.RESUME_GUIDE,
        )
        published_career_guide = CareerArticle.objects.create(
            **{**self.article_attributes, "title": "LinkedIn Profile Guide"},
            resource_type=CareerArticle.ResourceType.CAREER_GUIDE,
        )
        published_roadmap = CareerArticle.objects.create(
            **{**self.article_attributes, "title": "DevOps Engineer Roadmap"},
            resource_type=CareerArticle.ResourceType.SKILL_ROADMAP,
        )
        draft_interview = CareerArticle.objects.create(
            **{**self.article_attributes, "title": "Draft Interview Guide"},
            resource_type=CareerArticle.ResourceType.INTERVIEW_QUESTIONS,
            status=CareerArticle.Status.DRAFT,
        )

        self.assertEqual(
            list(CareerArticle.objects.interview_questions()),
            [published_interview],
        )
        self.assertEqual(
            list(CareerArticle.objects.resume_guides()),
            [published_resume],
        )
        self.assertEqual(
            list(CareerArticle.objects.career_guides()),
            [published_career_guide],
        )
        self.assertEqual(
            list(CareerArticle.objects.skill_roadmaps()),
            [published_roadmap],
        )
        self.assertEqual(list(CareerArticle.objects.featured()), [published_interview])
        self.assertNotIn(draft_interview, CareerArticle.objects.published())
