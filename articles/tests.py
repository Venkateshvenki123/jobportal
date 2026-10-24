import json
import re

from django.test import TestCase
from django.urls import reverse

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


class ResourceViewTests(TestCase):
    def setUp(self):
        self.category = ResourceCategory.objects.create(name="Python")
        self.article_attributes = {
            "category": self.category,
            "summary": "Prepare for Python interviews with this practical guide.",
            "content": 'Python interview guide. <script>alert("x")</script>',
        }
        self.article = CareerArticle.objects.create(
            **self.article_attributes,
            title="Python Interview Questions",
            resource_type=CareerArticle.ResourceType.INTERVIEW_QUESTIONS,
            is_featured=True,
        )

    def create_article(self, **overrides):
        attributes = {
            **self.article_attributes,
            "title": "Another Career Resource",
            **overrides,
        }
        return CareerArticle.objects.create(**attributes)

    def test_resource_hub_shows_all_four_pillars_and_published_articles(self):
        resume = self.create_article(
            title="ATS Resume Guide",
            resource_type=CareerArticle.ResourceType.RESUME_GUIDE,
        )
        career = self.create_article(
            title="LinkedIn Career Guide",
            resource_type=CareerArticle.ResourceType.CAREER_GUIDE,
        )
        roadmap = self.create_article(
            title="Python Skill Roadmap",
            resource_type=CareerArticle.ResourceType.SKILL_ROADMAP,
        )
        self.create_article(
            title="Unpublished Interview Guide",
            resource_type=CareerArticle.ResourceType.INTERVIEW_QUESTIONS,
            status=CareerArticle.Status.DRAFT,
        )

        response = self.client.get(reverse("resources:hub"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(list(response.context["interview_questions"]), [self.article])
        self.assertEqual(list(response.context["resume_guides"]), [resume])
        self.assertEqual(list(response.context["career_guides"]), [career])
        self.assertEqual(list(response.context["roadmaps"]), [roadmap])
        self.assertContains(response, "Interview Questions")
        self.assertContains(response, "ATS Resume Guides")
        self.assertContains(response, "Career Playbooks")
        self.assertContains(response, "Skill Roadmaps")

    def test_section_view_maps_sections_filters_search_and_category(self):
        matching = self.create_article(
            title="Django Interview Questions",
            resource_type=CareerArticle.ResourceType.INTERVIEW_QUESTIONS,
            summary="Questions about Django.",
        )
        self.create_article(
            title="ATS Resume Question Guide",
            resource_type=CareerArticle.ResourceType.RESUME_GUIDE,
        )
        self.create_article(
            title="Draft Django Interview",
            resource_type=CareerArticle.ResourceType.INTERVIEW_QUESTIONS,
            status=CareerArticle.Status.DRAFT,
        )

        response = self.client.get(
            reverse("resources:section_list", kwargs={"section": "interview"}),
            {"q": "Django", "category": self.category.slug},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.context["total_count"], 1)
        self.assertEqual(list(response.context["articles"]), [matching])
        self.assertEqual(response.context["section_title"], "Technical & HR Interview Question Banks")

    def test_invalid_section_falls_back_to_career_guides(self):
        career_guide = self.create_article(
            title="Career Switcher Guide",
            resource_type=CareerArticle.ResourceType.CAREER_GUIDE,
        )

        response = self.client.get(
            reverse("resources:section_list", kwargs={"section": "invalid"})
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.context["section"], "guide")
        self.assertEqual(list(response.context["articles"]), [career_guide])

    def test_detail_counts_views_and_renders_safe_techarticle_schema(self):
        response = self.client.get(
            reverse("resources:article_detail", kwargs={"slug": self.article.slug})
        )

        self.assertEqual(response.status_code, 200)
        self.article.refresh_from_db()
        self.assertEqual(self.article.view_count, 1)
        schema_match = re.search(
            r'<script type="application/ld\+json">(.*?)</script>',
            response.content.decode(),
            re.DOTALL,
        )
        self.assertIsNotNone(schema_match)
        schema = json.loads(schema_match.group(1))
        self.assertEqual(schema["@type"], "TechArticle")
        self.assertEqual(schema["headline"], self.article.title)
        self.assertNotIn("<script>", schema["description"])
        self.assertContains(response, "1 min read")

    def test_detail_recommends_only_published_articles_of_same_type(self):
        related = self.create_article(
            title="More Python Interview Questions",
            resource_type=CareerArticle.ResourceType.INTERVIEW_QUESTIONS,
        )
        self.create_article(
            title="Python Roadmap",
            resource_type=CareerArticle.ResourceType.SKILL_ROADMAP,
        )
        self.create_article(
            title="Archived Interview Resource",
            resource_type=CareerArticle.ResourceType.INTERVIEW_QUESTIONS,
            status=CareerArticle.Status.ARCHIVED,
        )

        response = self.client.get(
            reverse("resources:article_detail", kwargs={"slug": self.article.slug})
        )
        self.assertEqual(list(response.context["related_articles"]), [related])

    def test_draft_article_is_not_public(self):
        draft = self.create_article(
            title="Private Draft Guide",
            status=CareerArticle.Status.DRAFT,
        )

        response = self.client.get(
            reverse("resources:article_detail", kwargs={"slug": draft.slug})
        )
        self.assertEqual(response.status_code, 404)
