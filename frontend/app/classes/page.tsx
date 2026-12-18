import ClassesView from '@/app/_views/ClassesView';
import { JsonLd } from '@/components/site/JsonLd';
import { fetchCourseCards } from '@/lib/course-cards';
import { breadcrumbSchema, buildMetadata, courseSchema } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'English, German and Computer Courses in Herat',
  description:
    'Browse all courses at Tasallot Educational Center: English (TOEFL, Duolingo, Speaking), German from beginner to advanced, Python, web development, QuickBooks and ICDL.',
  path: '/classes',
});

export const revalidate = 60;

export default async function Page() {
  const cards = await fetchCourseCards();
  const schema = [
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Courses', path: '/classes' },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: cards.map((course, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: courseSchema({
          name: course.title,
          description: course.description,
          path: `/classes/${course.slug}/available`,
          instructor: course.teacher?.name,
        }),
      })),
    },
  ];
  return (
    <>
      <JsonLd data={schema} />
      <ClassesView />
    </>
  );
}
